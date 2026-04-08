const express = require('express');
const router = express.Router();
const db = require('../models/index');
const axios = require("axios"); 
const { verifyToken } = require('../middleware/authMiddleware');

//NUMBER CORRRECTION
const formatPhone = (phone) => {
    if (!phone) return null;
    phone = phone.toString().trim();
    if (phone.startsWith("+")) {
        phone = phone.substring(1);
    }
    if (phone.startsWith("0")) {
        phone = "94" + phone.substring(1);
    }
    return phone;
};
//SMS SEND
const sendSMS = async (phone, message) => {
    try {
        await axios.get("https://app.notify.lk/api/v1/send", {
            params: {
                user_id: "31175",
                api_key: process.env.NOTIFY_API_KEY,
                sender_id: "NotifyDEMO",
                to: formatPhone(phone),
                message: message
            }
        });

        console.log("SMS sent");

    } catch (err) {
        console.error("SMS Error:", err.response?.data || err.message);
    }
};
//GET all reservations with User and Medicine details
router.get('/all-reservations', async (req, res) => {
    try {
        const reservations = await db.Reservation.findAll({
            include: [
                {
                    model: db.User,
                    attributes: ['id', 'name', 'email', 'tel'],
                },
                {
                    model: db.ReservationItem,
                    as: 'items',       
                    include: [
                        {
                            model: db.Medicine,
                            as: 'Medicine', 
                            attributes: ['id', 'name', 'price']
                        }
                    ]
                }
            ]
        });
        res.json(reservations);
    } catch (err) {
        console.error("Fetch all reservations error:", err);
        res.status(500).json({ error: err.message });
    }
});
// UPDATE reservation status
router.put('/reservation/status/:id', async (req,res)=>{
    const t = await db.sequelize.transaction();
    try{
    const {status} = req.body;
    const reservationId = req.params.id;
    const reservation = await db.Reservation.findByPk(reservationId,{
        include:[{
            model:db.ReservationItem,
            as:'items'
        }]
    });

    if(!reservation){
        await t.rollback();
        return res.status(404).json({error:"Reservation not found"});
    }

    const oldStatus = reservation.Status;

    if(status === 'Quoted' && oldStatus === 'Pending'){
        for(const item of reservation.items){

            const stock = await db.Stock.findOne({
                where:{medicine_id:item.medicine_id}
            });

            if(!stock || stock.quantity < item.quantity){
                await t.rollback();
                return res.status(400).json({
                    error:`Insufficient stock for medicine ${item.medicine_id}`
                });
            }

            await stock.decrement('quantity',{
                by:item.quantity,
                transaction:t
            });

        }

    }
    if(status === 'Rejected' && (oldStatus === 'Quoted' || oldStatus === 'Confirmed' )){
        for(const item of reservation.items){
            const stock = await db.Stock.findOne({
                where:{medicine_id:item.medicine_id}
            });
            if(stock){
                await stock.increment('quantity',{
                    by:item.quantity,
                    transaction:t
                });
            }
        }
    }


    await reservation.update({
        Status:status
    },{transaction:t});
    const user = await db.User.findByPk(reservation.user_id);

    if(status === "Rejected"){
        if(user && user.tel){
            const message = `Your pharmacy reservation #${reservation.id} has been ${status}. Please contact us for details.`;
            await sendSMS(user.tel, message);
        }
    }
    await db.Notification.create({
        user_id:reservation.user_id,
        Message:`Your reservation has been ${status}.`,
        type:'STATUS_UPDATE',
        is_read:false

    },{transaction:t});

    await t.commit();

    res.json({message:`Reservation ${status} successfully`});

    }catch(err){

    await t.rollback();
    console.error(err);
    res.status(500).json({error:err.message});
    }

});
//CHECKOUT
router.post('/checkout', verifyToken, async (req, res) => {
    const userId = req.user.id; 
    const t = await db.sequelize.transaction();

    try {
        const cartItems = await db.Cart.findAll({
            where: { user_id: userId }
        });

        if (cartItems.length === 0) {
            return res.status(400).json({ error: "Cart empty" });
        }

        const now = new Date();
        const currentDate = now.toISOString().split('T')[0];
        const currentTime = now.toTimeString().split(' ')[0]; 

        const reservation = await db.Reservation.create({
            user_id: userId,
            status: 'Pending', 
            date: currentDate,
            time: currentTime
        }, { transaction: t });
        const items = cartItems.map(item => ({
            reservation_id: reservation.id,
            medicine_id: item.medicine_id,
            quantity: item.quantity
        }));

        await db.ReservationItem.bulkCreate(items, { transaction: t });

        await db.Cart.destroy({
            where: { user_id: userId },
            transaction: t
        });

        await t.commit();
        res.json({ message: "Reservation created", reservationId: reservation.id });

    } catch (err) {
        await t.rollback();
        console.error("Checkout Error:", err);
        res.status(500).json({ error: "Failed to process checkout" });
    }
});
//SEND QUOTATION
router.put('/reservation/quote/:id', async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
        const reservationId = req.params.id;
        const { quotedItems } = req.body;

        const reservation = await db.Reservation.findByPk(reservationId, {
            include: [{ model: db.ReservationItem, as: 'items' }]
        });

        if (!reservation) {
            await t.rollback();
            return res.status(404).json({ error: "Reservation not found" });
        }

        for (const qItem of quotedItems) {
            let quantity = qItem.quantity || 1;
            let reservationItem = null;

            if (qItem.reservation_item_id) {
                reservationItem = reservation.items.find(i => i.id === qItem.reservation_item_id);
                if (!reservationItem) continue;
                quantity = reservationItem.quantity;
            }

            const stock = await db.Stock.findOne({ where: { medicine_id: qItem.medicine_id } });
            if (!stock || stock.quantity < quantity) {
                await t.rollback();
                return res.status(400).json({
                    error: `Insufficient stock for medicine ${qItem.medicine_id}`
                });
            }
        }

        for (const qItem of quotedItems) {
            let quantity = qItem.quantity;
            let reservationItem = null;

            if (qItem.reservation_item_id) {
                reservationItem = reservation.items.find(i => i.id === qItem.reservation_item_id);
                quantity = reservationItem.quantity;
            }

            await db.Stock.decrement('quantity', {
                by: quantity,
                where: { medicine_id: qItem.medicine_id },
                transaction: t
            });

            if (reservationItem) {
                await reservationItem.update({
                    medicine_id: qItem.medicine_id,
                    quoted_price: qItem.quoted_price,
                    is_available: true
                }, { transaction: t });
            } else {
                await db.ReservationItem.create({
                    reservation_id: reservation.id,
                    medicine_id: qItem.medicine_id,
                    quantity: qItem.quantity,
                    quoted_price: qItem.quoted_price,
                    is_available: true
                }, { transaction: t });
            }
        }

        await reservation.update({ Status: "Quoted" }, { transaction: t });

        await db.Notification.create({
            user_id: reservation.user_id,
            Message: `Your reservation #${reservation.id} has been quoted.`,
            type: 'QUOTE',
            is_read: false
        }, { transaction: t });

        await t.commit();

        const user = await db.User.findByPk(reservation.user_id);
        if (user && user.tel) {
            const message = `Your pharmacy quotation for reservation #${reservation.id} is ready. Please visit the website to review and confirm your order.`;
            await sendSMS(user.tel, message);
        }

        res.json({ message: "Quote sent successfully and stock reserved" });

    } catch (err) {
        await t.rollback();
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});
//CONFIRM QUOTE
router.put('/reservation/confirm/:id', async (req, res) => {

    const t = await db.sequelize.transaction();

    try {

        const reservationId = req.params.id;

        const reservation = await db.Reservation.findByPk(reservationId, {
            include: [
                {
                    model: db.ReservationItem,
                    as: 'items'
                }
            ]
        });

        if (!reservation) {
            await t.rollback();
            return res.status(404).json({ error: "Reservation not found" });
        }

        if (reservation.Status !== "Quoted") {
            await t.rollback();
            return res.status(400).json({ error: "Only quoted reservations can be confirmed" });
        }

        await reservation.update(
            { Status: "Confirmed" },
            { transaction: t }
        );
        const user = await db.User.findByPk(reservation.user_id);
        if(user && user.tel){
            const message = `Your pharmacy reservation #${reservation.id} is confirmed. Please visit the pharmacy to collect your medicines.`;
            await sendSMS(user.tel, message);
        }
        await db.Notification.create({
            user_id: reservation.user_id,
            Message: "Your quotation has been confirmed.",
            type: "STATUS_UPDATE",
            is_read: false
        }, { transaction: t });

        await t.commit();

        res.json({ message: "Reservation confirmed successfully" });

    } catch (err) {

        await t.rollback();
        console.error(err);
        res.status(500).json({ error: err.message });

    }

});
//REJECT QOUTE
router.put('/reservation/reject/:id', async (req, res) => {

    const t = await db.sequelize.transaction();

    try {

        const reservationId = req.params.id;

        const reservation = await db.Reservation.findByPk(reservationId, {
            include: [
                {
                    model: db.ReservationItem,
                    as: 'items'
                }
            ]
        });

        if (!reservation) {
            await t.rollback();
            return res.status(404).json({ error: "Reservation not found" });
        }

        if (reservation.Status !== "Quoted") {
            await t.rollback();
            return res.status(400).json({ error: "Only quoted reservations can be rejected" });
        }

        for (const item of reservation.items) {

            if (item.is_available) {

                const stock = await db.Stock.findOne({
                    where: { medicine_id: item.medicine_id }
                });

                if (stock) {
                    await stock.increment('quantity', {
                        by: item.quantity,
                        transaction: t
                    });
                }

            }

        }

        await reservation.update(
            { Status: "Rejected" },
            { transaction: t }
        );

        await db.Notification.create({
            user_id: reservation.user_id,
            Message: "Your quotation has been rejected.",
            type: "STATUS_UPDATE",
            is_read: false
        }, { transaction: t });

        await t.commit();

        res.json({ message: "Reservation rejected and stock restored" });

    } catch (err) {

        await t.rollback();
        console.error(err);
        res.status(500).json({ error: err.message });

    }
});
//ADMIN REPORT
router.get('/report', async (req, res) => {
    try {
        const { Op } = require('sequelize');
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const report = await db.Reservation.findAll({
            where: {
                date: { [Op.gte]: startOfMonth }
            },
            include: [{ 
                model: db.User, 
                attributes: ['name', 'email'] 
            }],
            order: [['date', 'DESC']]
        });
        
        res.json(report || []); 
    } catch (err) {
        console.error("Report Error:", err);
        res.status(500).json({ error: err.message });
    }
});
//COMPLETE PICKUP
router.put('/reservation/complete/:id', async (req, res) => {

    const t = await db.sequelize.transaction();

    try {

        const reservationId = req.params.id;

        const reservation = await db.Reservation.findByPk(reservationId);

        if (!reservation) {
            await t.rollback();
            return res.status(404).json({ error: "Reservation not found" });
        }

        if (reservation.Status !== "Confirmed") {
            await t.rollback();
            return res.status(400).json({ error: "Only confirmed reservations can be completed" });
        }

        await reservation.update(
            { Status: "Completed" },
            { transaction: t }
        );

        const user = await db.User.findByPk(reservation.user_id);

        if (user && user.tel) {
            const message = `Thank you for collecting your medicines from our pharmacy. We appreciate your visit and hope to serve you again soon!`;
            await sendSMS(user.tel, message);
        }

        await db.Notification.create({
            user_id: reservation.user_id,
            Message: "Your reservation has been completed. Thank you for visiting us!",
            type: "STATUS_UPDATE",
            is_read: false
        }, { transaction: t });

        await t.commit();

        res.json({ message: "Reservation marked as completed" });

    } catch (err) {

        await t.rollback();
        console.error(err);
        res.status(500).json({ error: err.message });

    }

});

const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/prescriptions'); 
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage });
router.post('/reservation/upload', upload.single('prescription'), async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
        const userId = req.body.user_id; 
        if (!userId) return res.status(400).json({ error: "User ID required" });

        if (!req.file) return res.status(400).json({ error: "Prescription file required" });

        const now = new Date();
        const currentDate = now.toISOString().split('T')[0];
        const currentTime = now.toTimeString().split(' ')[0];

        const reservation = await db.Reservation.create({
            user_id: userId,
            PrescriptionImage: `uploads/prescriptions/${req.file.filename}`,
            Status: 'Pending',
            date: currentDate,
            time: currentTime
        }, { transaction: t });

        await t.commit();

        res.json({
            message: "Reservation created successfully",
            reservationId: reservation.id,
            PrescriptionImage: reservation.PrescriptionImage
        });

    } catch (err) {
        await t.rollback();
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;