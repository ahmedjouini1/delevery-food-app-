// src/components/ContactTable.js
import React, { useState, useEffect } from 'react';
import { fetchContacts } from '../../services/api';
import './ContactTable.css';

const ContactTable = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const getContacts = async () => {
            try {
                setLoading(true);
                const data = await fetchContacts();
                setContacts(data);
            } catch (error) {
                setError(error.message || 'Failed to fetch contacts');
                console.error('Error fetching contacts:', error);
            } finally {
                setLoading(false);
            }
        };

        getContacts();
    }, []);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return <div className="contact-loading">Loading contacts...</div>;
    }

    if (error) {
        return <div className="contact-error">Error: {error}</div>;
    }

    return (
        <div className="contact-table-container">
            <h2>Contact Messages</h2>
            {contacts.length === 0 ? (
                <p>No contact messages found.</p>
            ) : (
                <div className="contact-table-wrapper">
                    <table className="contact-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Message</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contacts.map((contact) => (
                                <tr key={contact._id} className={`contact-row status-${contact.status}`}>
                                    <td>{contact.name}</td>
                                    <td>{contact.email}</td>
                                    <td className="message-cell">{contact.message}</td>
                                    <td>
                                        <span className={`status-badge status-${contact.status}`}>
                                            {contact.status}
                                        </span>
                                    </td>
                                    <td>{formatDate(contact.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ContactTable;
