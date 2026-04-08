import React, { useEffect, useState } from 'react';
import './AdminReport.css';

const AdminReport = () => {
    const [reservations, setReservations] = useState([]);

    useEffect(() => {
        fetch("http://localhost:5000/api/reservation/report")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setReservations(data);
                } else {
                    setReservations([]);
                }
            });
    }, []);

    const getStatusCount = (status) =>
        reservations.filter(r => r.Status === status).length;

    return (
        <div className="report-wrapper report-wide">

            <div className="report-header">
                <div className="title-group">
                    <h2>Monthly Reservation Report</h2>
                    <p className="report-count">
                        Total Reservations: {reservations.length}
                    </p>
                </div>
            </div>

            {/* STATUS CARDS */}
            <div className="report-stats">

                <div className="report-card">
                    <h3>Pending</h3>
                    <p>{getStatusCount('Pending')}</p>
                </div>

                <div className="report-card">
                    <h3>Quoted</h3>
                    <p>{getStatusCount('Quoted')}</p>
                </div>

                <div className="report-card">
                    <h3>Confirmed</h3>
                    <p>{getStatusCount('Confirmed')}</p>
                </div>

                <div className="report-card">
                    <h3>Completed</h3>
                    <p>{getStatusCount('Completed')}</p>
                </div>

                <div className="report-card">
                    <h3>Rejected</h3>
                    <p>{getStatusCount('Rejected')}</p>
                </div>

            </div>

            {/* TABLE */}
            <table className="report-table-modern">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>User</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {reservations.map(r => (
                        <tr key={r.id}>
                            <td className="font-medium">
                                {new Date(r.date).toLocaleDateString()}
                            </td>

                            <td className="text-secondary">
                                {r.User?.name || 'N/A'}
                            </td>

                            <td>
                                <span className={`report-status status-${r.Status.toLowerCase()}`}>
                                    {r.Status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

        </div>
    );
};

export default AdminReport;