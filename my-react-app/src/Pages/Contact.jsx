import React from 'react'
import { IoCallOutline } from "react-icons/io5";
import { MdOutlineMailOutline } from "react-icons/md";
import { CiLocationOn } from "react-icons/ci";

export default function Contact() {
  return (
    <>

        <div className="hero bg-success text-white text-center py-5">
            <h1 className="fw-bold">Contact Us</h1>
            <p>Have questions? Our team of licensed pharmacists is here to help you.</p>
        </div>

        <div className="container" style={{ marginTop: "-50px" }}> 
            <div className="row g-4 justify-content-center">
                <div className="col-12 col-md-4">
                    <div className="card h-100 shadow border-0 p-4 text-center rounded-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-light p-3 rounded-3 text-success">
                                <IoCallOutline size={30} />
                            </div>
                            <div className="text-start">
                                <small className="text-uppercase fw-bold text-muted">Call Us</small>
                                <p className="mb-0 fw-bold">+94 72 091 7352</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card h-100 shadow border-0 p-4 text-center rounded-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-blue-light p-3 rounded-3 text-primary" style={{backgroundColor: '#e7f0ff'}}>
                                <MdOutlineMailOutline size={30}/>
                            </div>
                            <div className="text-start">
                                <small className="text-uppercase fw-bold text-muted">Email Us</small>
                                <p className="mb-0 fw-bold">Venuspharmacy@gmail.com</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card h-100 shadow border-0 p-4 text-center rounded-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-orange-light p-3 rounded-3 text-warning" style={{backgroundColor: '#fff4e6'}}>
                                <CiLocationOn size={30}/>
                            </div>
                            <div className="text-start">
                                <small className="text-uppercase fw-bold text-muted">Visit Us</small>
                                <p className="mb-0 fw-bold small">4 Biyagama Rd, Peliyagoda 11700</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div className="container my-5">
        <div className="row g-5">
            <div className="col-12 col-lg-6">
            <div className="p-4 p-md-5 shadow rounded-4 bg-white h-100">
                <h2 className="fw-bold mb-4">Send us a Message</h2>

                <form>
                <div className="row g-3">
                    <div className="col-md-6">
                    <label className="form-label fw-semibold">Your Name</label>
                    <input type="text" className="form-control bg-light border-0 py-2" placeholder="John Doe" />
                    </div>
                    <div className="col-md-6">
                    <label className="form-label fw-semibold">Email Address</label>
                    <input type="email" className="form-control bg-light border-0 py-2" placeholder="john@example.com" />
                    </div>
                </div>

                <div className="mt-3">
                    <label className="form-label fw-semibold">Subject</label>
                    <input type="text" className="form-control bg-light border-0 py-2" placeholder="How can we help?" />
                </div>

                <div className="mt-3">
                    <label className="form-label fw-semibold">Message</label>
                    <textarea className="form-control bg-light border-0" rows="5" placeholder="Type your message here..."></textarea>
                </div>

                <button type="submit" className="btn btn-success w-100 mt-4 py-3 fw-bold rounded-3">
                    Send Message
                </button>
                </form>
            </div>
            </div>


            <div className="col-12 col-lg-6">
            <div className="shadow rounded-4 overflow-hidden h-100">
                <iframe
                title="Pharmacy Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.5847424161734!2d79.914972!3d6.939109!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2570020e97e87%3A0x6b9e2893f0b09335!2s4%20Biyagama%20Rd%2C%20Kelaniya%2011600!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
                className="w-100"
                style={{ height: "100%", minHeight: "500px", border: 0 }}
                allowFullScreen
                loading="lazy"
                ></iframe>
            </div>
            </div>

        </div>
        </div>
                
    </>
  )
}
