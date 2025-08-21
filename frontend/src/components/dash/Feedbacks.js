import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Paper, Typography, Button, Switch, Table, TableBody, TableCell, TableHead, TableRow, TablePagination, Select, MenuItem, Checkbox, Stack } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import styles from './Dashboard.module.css';

const Feedbacks = () => {
    const [feedbacks, setFeedbacks] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalFeedbacks, setTotalFeedbacks] = useState(0);
    const [ratingFilter, setRatingFilter] = useState(''); // '', 1..5
    const [selected, setSelected] = useState([]);

    const fetchFeedbacks = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`/api/feedback?page=${page + 1}&limit=${rowsPerPage}`, {
                headers: { 'x-auth-token': token }
            });
            setFeedbacks(data.feedbacks);
            setTotalFeedbacks(data.total);
        } catch (error) {
            console.error('Error fetching feedbacks:', error);
            Swal.fire('Error', 'Could not fetch feedbacks.', 'error');
        }
    };

    useEffect(() => {
        fetchFeedbacks();
    }, [page, rowsPerPage]);

    const handleApprovalToggle = async (id, isApproved) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/feedback/${id}/approve`, {}, {
                headers: { 'x-auth-token': token }
            });
            Swal.fire('Success', `Feedback ${isApproved ? 'unapproved' : 'approved'} successfully!`, 'success');
            fetchFeedbacks();
        } catch (error) {
            console.error('Error updating feedback approval:', error);
            Swal.fire('Error', 'Could not update feedback status.', 'error');
        }
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('token');
                    await axios.delete(`/api/feedback/${id}`, {
                        headers: { 'x-auth-token': token }
                    });
                    Swal.fire('Deleted!', 'Feedback has been deleted.', 'success');
                    fetchFeedbacks();
                } catch (error) {
                    console.error('Error deleting feedback:', error);
                    Swal.fire('Error', 'Could not delete feedback.', 'error');
                }
            }
        });
    };

    const handleBulkDelete = () => {
        if (selected.length === 0) return;
        Swal.fire({
            title: 'Delete selected feedbacks?',
            text: `This will delete ${selected.length} feedback(s). This action cannot be undone.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('token');
                    await Promise.all(
                        selected.map(id => axios.delete(`/api/feedback/${id}`, { headers: { 'x-auth-token': token } }))
                    );
                    Swal.fire('Deleted!', 'Selected feedbacks have been deleted.', 'success');
                    setSelected([]);
                    fetchFeedbacks();
                } catch (error) {
                    console.error('Bulk delete error:', error);
                    Swal.fire('Error', 'Could not delete selected feedbacks.', 'error');
                }
            }
        });
    };

    const toggleSelect = (id) => {
        setSelected((prev) => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const toggleSelectAllCurrentPage = (checked) => {
        const currentIds = filteredFeedbacks.map(f => f._id);
        if (checked) setSelected((prev) => Array.from(new Set([...prev, ...currentIds])));
        else setSelected((prev) => prev.filter(id => !currentIds.includes(id)));
    };

    const filteredFeedbacks = feedbacks.filter(f => ratingFilter ? Number(f.rating) === Number(ratingFilter) : true);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    return (
        <Paper className={styles.tableWrapper}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ mb: 2 }}>
                <Typography variant="h5" component="h3" sx={{ flexGrow: 1 }}>Manage Feedbacks</Typography>
                <Select value={ratingFilter} onChange={(e) => { setRatingFilter(e.target.value); setPage(0); }} displayEmpty size="small">
                    <MenuItem value=""><em>All ratings</em></MenuItem>
                    {[5,4,3,2,1].map(r => (<MenuItem key={r} value={r}>{r} stars</MenuItem>))}
                </Select>
                <Button variant="outlined" color="error" disabled={selected.length === 0} onClick={handleBulkDelete}>Delete Selected</Button>
            </Stack>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell padding="checkbox">
                            <Checkbox
                                indeterminate={selected.length > 0 && selected.length < filteredFeedbacks.length}
                                checked={filteredFeedbacks.length > 0 && selected.length === filteredFeedbacks.length}
                                onChange={(e) => toggleSelectAllCurrentPage(e.target.checked)}
                            />
                        </TableCell>
                        <TableCell>User</TableCell>
                        <TableCell>Rating</TableCell>
                        <TableCell>Message</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {filteredFeedbacks.map((feedback) => (
                        <TableRow key={feedback._id} hover>
                            <TableCell padding="checkbox">
                                <Checkbox checked={selected.includes(feedback._id)} onChange={() => toggleSelect(feedback._id)} />
                            </TableCell>
                            <TableCell>{feedback.name}<br/><small>{feedback.email}</small></TableCell>
                            <TableCell>{feedback.rating} / 5</TableCell>
                            <TableCell>{feedback.message}</TableCell>
                            <TableCell>
                                <Switch
                                    checked={feedback.isApproved}
                                    onChange={() => handleApprovalToggle(feedback._id, feedback.isApproved)}
                                    color="primary"
                                />
                                {feedback.isApproved ? <FontAwesomeIcon icon={faCheckCircle} color="green" /> : <FontAwesomeIcon icon={faTimesCircle} color="red" />}
                            </TableCell>
                            <TableCell>
                                <Button onClick={() => handleDelete(feedback._id)} color="secondary">
                                    <FontAwesomeIcon icon={faTrash} />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={ratingFilter ? filteredFeedbacks.length : totalFeedbacks}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </Paper>
    );
};

export default Feedbacks;
