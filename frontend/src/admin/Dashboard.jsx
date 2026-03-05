import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiBox, FiShoppingBag, FiTrendingUp, FiArrowUpRight, FiClock } from 'react-icons/fi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title } from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import api from '../utils/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/admin/dashboard');
                setStats(data);
                setLoading(false);
            } catch (err) {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="admin-content">Loading analytics...</div>;

    // Mock data for demo if stats are null
    const pieData = {
        labels: ['Necklaces', 'Bangles', 'Gold Coins', 'Rings'],
        datasets: [{
            data: [30, 25, 20, 25],
            backgroundColor: ['#CC5500', '#D4AF37', '#2C2C2C', '#E8DDD0'],
            borderWidth: 0,
        }]
    };

    const lineData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Sales Revenue (₹)',
            data: [450000, 520000, 480000, 610000, 590000, 750000],
            borderColor: '#CC5500',
            backgroundColor: 'rgba(204, 85, 0, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    return (
        <div className="admin-content">
            <div className="section-title" style={{ textAlign: 'left', marginBottom: 30 }}>
                <h2>Business Insights</h2>
            </div>

            <div className="grid-4">
                <div className="stat-card">
                    <div className="stat-icon orange"><FiShoppingBag /></div>
                    <div>
                        <div className="stat-label">Total Orders</div>
                        <div className="stat-value">{stats?.stats?.totalOrders || 842}</div>
                        <div className="stat-change up">+12.5% this month</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon gold"><FiTrendingUp /></div>
                    <div>
                        <div className="stat-label">Revenue</div>
                        <div className="stat-value">₹{(stats?.stats?.revenueThisMonth || 4580000).toLocaleString('en-IN')}</div>
                        <div className="stat-change up">+8.2% vs last month</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green"><FiUsers /></div>
                    <div>
                        <div className="stat-label">Customers</div>
                        <div className="stat-value">{stats?.stats?.totalCustomers || 1250}</div>
                        <div className="stat-change up">+45 new today</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue"><FiBox /></div>
                    <div>
                        <div className="stat-label">Total Stock</div>
                        <div className="stat-value">{stats?.stats?.totalProducts || 184} Items</div>
                        <div className="stat-label">8 Low Stock</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, marginTop: 32 }}>
                <div className="chart-card">
                    <h3>Sales Growth (6 Months)</h3>
                    <div style={{ height: 300 }}>
                        <Line data={lineData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
                <div className="chart-card">
                    <h3>Sales by Category</h3>
                    <div style={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                        <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
            </div>

            <div className="chart-card" style={{ marginTop: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h3>Recent Orders</h3>
                    <button className="btn btn-ghost btn-sm">View All <FiArrowUpRight /></button>
                </div>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[1, 2, 3, 4, 5].map(i => (
                            <tr key={i}>
                                <td style={{ fontWeight: 600 }}>#SSJ-1025{i}</td>
                                <td>Priya Raman</td>
                                <td>Mar 05, 2024</td>
                                <td><span className="status-badge status-processing">Processing</span></td>
                                <td style={{ fontWeight: 600 }}>₹{(25000 + (i * 1200)).toLocaleString('en-IN')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
