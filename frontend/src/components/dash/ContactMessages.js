import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Paper, Typography, Button, Table, TableBody, TableCell, TableHead, TableRow, TablePagination, Select, MenuItem, TextField, Dialog, DialogActions, DialogContent, DialogTitle, Checkbox, Stack } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faReply, faTrash, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import styles from './Dashboard.module.css';

const ContactMessages = () => {
    const [messages, setMessages] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalMessages, setTotalMessages] = useState(0);
    const [statusFilter, setStatusFilter] = useState('');
    const [openReplyDialog, setOpenReplyDialog] = useState(false);
    const [currentMessage, setCurrentMessage] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [selected, setSelected] = useState([]);

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`/api/contact?page=${page + 1}&limit=${rowsPerPage}&status=${statusFilter}`, {
                headers: { 'x-auth-token': token }
            });
            setMessages(data.contacts);
            setTotalMessages(data.total);
        } catch (error) {
            console.error('Error fetching messages:', error);
            Swal.fire('Error', 'Could not fetch contact messages.', 'error');
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [page, rowsPerPage, statusFilter]);

    const handleReplyClick = (message) => {
        setCurrentMessage(message);
        setOpenReplyDialog(true);
    };

    const handleReplyDialogClose = () => {
        setOpenReplyDialog(false);
        setCurrentMessage(null);
        setReplyText('');
    };

    const handleSendReply = async () => {
        if (!replyText) {
            Swal.fire('Warning', 'Reply message cannot be empty.', 'warning');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            await axios.post(`/api/contact/${currentMessage._id}/reply`, { replyMessage: replyText }, {
                headers: { 'x-auth-token': token }
            });
            Swal.fire('Success', 'Reply sent successfully!', 'success');
            handleReplyDialogClose();
            fetchMessages();
        } catch (error) {
            console.error('Error sending reply:', error);
            Swal.fire('Error', 'Could not send reply.', 'error');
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
                    await axios.delete(`/api/contact/${id}`, {
                        headers: { 'x-auth-token': token }
                    });
                    Swal.fire('Deleted!', 'Message has been deleted.', 'success');
                    fetchMessages();
                } catch (error) {
                    console.error('Error deleting message:', error);
                    Swal.fire('Error', 'Could not delete message.', 'error');
                }
            }
        });
    };

    const handleBulkDelete = () => {
        if (selected.length === 0) return;
        Swal.fire({
            title: 'Delete selected messages?',
            text: `This will delete ${selected.length} message(s). This action cannot be undone.`,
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
                        selected.map(id => axios.delete(`/api/contact/${id}`, { headers: { 'x-auth-token': token } }))
                    );
                    Swal.fire('Deleted!', 'Selected messages have been deleted.', 'success');
                    setSelected([]);
                    fetchMessages();
                } catch (error) {
                    console.error('Bulk delete error:', error);
                    Swal.fire('Error', 'Could not delete selected messages.', 'error');
                }
            }
        });
    };

    const toggleSelect = (id) => {
        setSelected((prev) => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const toggleSelectAllCurrentPage = (checked) => {
        const currentIds = messages.map(m => m._id);
        if (checked) setSelected((prev) => Array.from(new Set([...prev, ...currentIds])));
        else setSelected((prev) => prev.filter(id => !currentIds.includes(id)));
    };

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
                <Typography variant="h5" component="h3" sx={{ flexGrow: 1 }}>Contact Messages</Typography>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} displayEmpty size="small">
                    <MenuItem value="">All Statuses</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="replied">Replied</MenuItem>
                    <MenuItem value="closed">Closed</MenuItem>
                </Select>
                <Button variant="outlined" color="error" disabled={selected.length === 0} onClick={handleBulkDelete}>Delete Selected</Button>
            </Stack>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell padding="checkbox">
                            <Checkbox
                                indeterminate={selected.length > 0 && selected.length < messages.length}
                                checked={messages.length > 0 && selected.length === messages.length}
                                onChange={(e) => toggleSelectAllCurrentPage(e.target.checked)}
                            />
                        </TableCell>
                        <TableCell>User</TableCell>
                        <TableCell>Subject</TableCell>
                        <TableCell>Message</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {messages.map((msg) => (
                        <TableRow key={msg._id} hover>
                            <TableCell padding="checkbox">
                                <Checkbox checked={selected.includes(msg._id)} onChange={() => toggleSelect(msg._id)} />
                            </TableCell>
                            <TableCell>{msg.name}<br/><small>{msg.email}</small></TableCell>
                            <TableCell>{msg.subject}</TableCell>
                            <TableCell>{msg.message}</TableCell>
                            <TableCell>{msg.status}</TableCell>
                            <TableCell>
                                <Button onClick={() => handleReplyClick(msg)} color="primary">
                                    <FontAwesomeIcon icon={faReply} />
                                </Button>
                                <Button onClick={() => handleDelete(msg._id)} color="secondary">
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
                count={totalMessages}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
            <Dialog open={openReplyDialog} onClose={handleReplyDialogClose} fullWidth>
                <DialogTitle>Reply to {currentMessage?.name}</DialogTitle>
                <DialogContent>
                    <Typography variant="subtitle1">Subject: {currentMessage?.subject}</Typography>
                    <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>{currentMessage?.message}</Typography>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Your Reply"
                        type="text"
                        fullWidth
                        multiline
                        rows={4}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleReplyDialogClose}>Cancel</Button>
                    <Button onClick={handleSendReply} startIcon={<FontAwesomeIcon icon={faEnvelope} />}>Send Reply</Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export default ContactMessages;
