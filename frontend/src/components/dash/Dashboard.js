import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faTachometerAlt, faUsers, faChartLine, faCogs, faSignOutAlt,
    faBell, faUser, faSearch, faBoxOpen, faTruck, faAddressBook, faArrowLeft,
    faCommentDots, faEnvelopeOpenText
} from '@fortawesome/free-solid-svg-icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { fetchUsers, getAdminDashboard } from '../../services/api';
import styles from './Dashboard.module.css';
import { Paper, Grid, Typography, Box } from '@mui/material';

// Chart.js imports
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
    const [users, setUsers] = useState([]);
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();

    const getUsers = async () => {
        try {
            const data = await fetchUsers();
            // Extract users array from the response
            setUsers(data.users || []);
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]); // Set empty array on error
        }
    };

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                getUsers();
                const res = await getAdminDashboard();
                setDashboard(res.dashboard);
            } catch (e) {
                console.error('Error loading dashboard:', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleLogout = (e) => {
        e?.preventDefault?.();
        try {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        } catch {}
        navigate('/');
    };

    // Chart data and options derived from ordersByStatus
    const statusLabels = (dashboard?.ordersByStatus || []).map(s => s._id);
    const statusCounts = (dashboard?.ordersByStatus || []).map(s => s.count);
    const chartData = {
        labels: statusLabels,
        datasets: [
            {
                label: 'Orders by Status',
                data: statusCounts,
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'top' },
            title: { display: true, text: 'Order Status Distribution' },
        },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    };

    // Recent orders table rows
    const recentOrders = (dashboard?.recentOrders || []).map(o => ({
        id: o._id || o.orderNumber,
        orderNumber: o.orderNumber,
        customer: o.user?.name || o.user?.email,
        total: o.pricing?.total,
        status: o.status,
        date: new Date(o.createdAt).toLocaleString(),
    }));

    return (
        <div className={styles.dashboardContainer}>
            <aside className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <h2>Admin Panel</h2>
                </div>
                <ul className={styles.sidebarMenu}>
                    <li><Link to="/dash"><FontAwesomeIcon icon={faTachometerAlt} /> Dashboard</Link></li>
                    <li><Link to="/dash/users"><FontAwesomeIcon icon={faUsers} /> Users</Link></li>
                    <li><Link to="/dash/analytics"><FontAwesomeIcon icon={faChartLine} /> Analytics</Link></li>
                    <li><Link to="/dash/products"><FontAwesomeIcon icon={faBoxOpen} /> Products</Link></li>
                    <li><Link to="/dash/orders"><FontAwesomeIcon icon={faAddressBook} /> Orders</Link></li>
                    <li><Link to="/dash/delivery-persons"><FontAwesomeIcon icon={faTruck} /> Delivery Persons</Link></li>
                    <li><Link to="/dash/feedbacks"><FontAwesomeIcon icon={faCommentDots} /> Feedbacks</Link></li>
                    <li><Link to="/dash/contact-messages"><FontAwesomeIcon icon={faEnvelopeOpenText} /> Contact Messages</Link></li>
                    <li><Link to="/dash/settings"><FontAwesomeIcon icon={faCogs} /> Settings</Link></li>
                    <li><Link to="/" onClick={handleLogout}><FontAwesomeIcon icon={faSignOutAlt} /> Logout</Link></li>
                    <li><Link to="/"><FontAwesomeIcon icon={faArrowLeft} /> Back</Link></li>
                </ul>
            </aside>

            <main className={styles.mainContent}>
                <header className={styles.topBar}>
                    <div className={styles.searchBar}>
                        <input type="text" placeholder="Search..." />
                        <button><FontAwesomeIcon icon={faSearch} /></button>
                    </div>
                    <div className={styles.topBarRight}>
                        <div className={styles.notifications}>
                            <a href="/notifications"><FontAwesomeIcon icon={faBell} /></a>
                        </div>
                        <div className={styles.profile}>
                            <a href="/profile"><FontAwesomeIcon icon={faUser} /> Admin</a>
                        </div>
                    </div>
                </header>

                <section>
                    {/* Conditionally render the dashboard main content */}
                    {location.pathname === '/dash' && (
                        <div>
                            <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700, color: '#2d3748' }}>
                                Dashboard Overview
                            </Typography>

                            {/* Statistics Cards */}
                            <Grid container spacing={3} className={styles.cards}>
                                {/* Removed Total Users card as requested */}
                                <Grid item xs={12} sm={6} md={3}>
                                    <Paper className={styles.card}>
                                        <Typography variant="h6" component="h3">Total Products</Typography>
                                        <Typography variant="h4" component="p">{dashboard?.overview?.totalProducts ?? '-'}</Typography>
                                    </Paper>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Paper className={styles.card}>
                                        <Typography variant="h6" component="h3">Total Orders</Typography>
                                        <Typography variant="h4" component="p">{dashboard?.overview?.totalOrders ?? '-'}</Typography>
                                    </Paper>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Paper className={styles.card}>
                                        <Typography variant="h6" component="h3">Today Revenue</Typography>
                                        <Typography variant="h4" component="p">{dashboard?.overview?.todayRevenue ? `$${dashboard.overview.todayRevenue.toFixed(2)}` : '$0.00'}</Typography>
                                    </Paper>
                                </Grid>
                            </Grid>

                            {/* Sales Chart */}
                            <Paper className={styles.charts}>
                                <Box>
                                    <Bar data={chartData} options={chartOptions} />
                                </Box>
                            </Paper>

                            {/* Recent Orders Table */}
                            <Paper className={styles.tableWrapper}>
                                <Typography variant="h5" component="h3">Recent Orders</Typography>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Order #</th>
                                            <th>Customer</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentOrders.map(row => (
                                            <tr key={row.id}>
                                                <td>{row.orderNumber}</td>
                                                <td>{row.customer}</td>
                                                <td>${row.total?.toFixed(2)}</td>
                                                <td>{row.status}</td>
                                                <td>{row.date}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </Paper>
                        </div>
                    )}

                    {/* Outlet for other components */}
                    <Outlet />
                </section>
            </main>
        </div>
    );
};

export default Dashboard;
