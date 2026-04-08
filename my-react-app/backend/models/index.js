const { sequelize } = require('../config/db');
const Medicine = require('./MedicineModel');
const Reservation = require('./ReservationModel');
const Stock = require('./StockModel');
const User=require('./UserModel');
const Cart = require('./CartModel');
const Feedback = require('./FeedbackModel');
const Notification=require('./NotificationModel');
const ReservationItem = require('./ReservationItemModel');


Medicine.hasOne(Stock, { foreignKey: 'medicine_id', as: 'inventory' });
Stock.belongsTo(Medicine, { foreignKey: 'medicine_id', targetKey: 'id', as: 'Medicine' });

User.hasMany(Reservation,{foreignKey:'user_id'});
Reservation.belongsTo(User, { foreignKey: 'user_id' });

Reservation.hasMany(ReservationItem,{foreignKey:'reservation_id', as:'items'});
ReservationItem.belongsTo(Reservation,{foreignKey:'reservation_id'});

Medicine.hasMany(ReservationItem,{foreignKey:'medicine_id'})
ReservationItem.belongsTo(Medicine,{foreignKey:'medicine_id',as:'Medicine'});

User.hasMany(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });

Medicine.hasMany(Cart, { foreignKey: 'medicine_id' });
Cart.belongsTo(Medicine, { foreignKey: 'medicine_id' });

User.hasMany(Feedback, { foreignKey: 'user_id' });
Feedback.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Notification, { foreignKey: 'user_id' });
Notification.belongsTo(User, { foreignKey: 'user_id' });
const db = {
    sequelize,
    Medicine,
    Stock,
    Reservation,
    ReservationItem,
    User,
    Cart,
    Feedback,
    Notification
};
module.exports = db;