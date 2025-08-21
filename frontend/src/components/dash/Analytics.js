import React, { useEffect, useState } from 'react';
import './Analytics.css';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { getSalesAnalytics, getProductAnalytics } from '../../services/api';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const Analytics = () => {
    const [period, setPeriod] = useState('week');
    const [sales, setSales] = useState([]); // [{ _id, revenue, orders }]
    const [categories, setCategories] = useState([]); // [{ _id: category, revenue, quantity }]
    const [topProducts, setTopProducts] = useState([]); // [{ name, totalSold }]
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadData = async (p) => {
        setLoading(true);
        setError(null);
        try {
            const salesRes = await getSalesAnalytics(p);
            setSales(salesRes?.analytics?.salesData || []);
            setCategories(salesRes?.analytics?.categoryData || []);

            const prodRes = await getProductAnalytics();
            setTopProducts(prodRes?.analytics?.topProducts || []);
        } catch (e) {
            setError(e?.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(period);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [period]);

    const lineData = {
        labels: sales.map(s => s._id),
        datasets: [
            {
                label: 'Revenue',
                data: sales.map(s => s.revenue),
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                fill: true,
                tension: 0.3,
            },
            {
                label: 'Orders',
                data: sales.map(s => s.orders),
                borderColor: 'rgba(99, 102, 241, 1)',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                fill: true,
                yAxisID: 'y1',
                tension: 0.3,
            },
        ],
    };

    const lineOptions = {
        responsive: true,
        interaction: { mode: 'index', intersect: false },
        stacked: false,
        plugins: { legend: { position: 'top' }, title: { display: true, text: `Revenue & Orders (${period})` } },
        scales: {
            y: { type: 'linear', display: true, position: 'left', beginAtZero: true },
            y1: { type: 'linear', display: true, position: 'right', grid: { drawOnChartArea: false }, beginAtZero: true },
        },
    };

    const barData = {
        labels: topProducts.map(p => p.name),
        datasets: [
            {
                label: 'Units Sold',
                data: topProducts.map(p => p.totalSold),
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
            },
        ],
    };

    return (
        <div className="analytics-container">
            <h2>Analytics Overview</h2>
            <div style={{ marginBottom: 16 }}>
                <label style={{ marginRight: 8 }}>Period:</label>
                <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                    <option value="day">Day</option>
                    <option value="week">Week</option>
                    <option value="month">Month</option>
                    <option value="year">Year</option>
                </select>
            </div>
            {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}
            {loading ? (
                <div>Loading analytics...</div>
            ) : (
                <div className="chart-container">
                    <div className="chart">
                        <h3>Revenue & Orders Over Time</h3>
                        <Line data={lineData} options={lineOptions} />
                    </div>
                    <div className="chart">
                        <h3>Top Products (Units Sold)</h3>
                        <Bar data={barData} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Analytics;
