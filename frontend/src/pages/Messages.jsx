import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, User, Search, Paperclip, File, Download, X } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useAppointments } from '../context/AppointmentContext';

const Messages = () => {
    const { user } = useAuth();
    const { appointments, doctors } = useAppointments();
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [imageUrls, setImageUrls] = useState({}); // Store blob URLs for images
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        loadConversations();
    }, [appointments, doctors]);

    useEffect(() => {
        if (selectedConversation) {
            fetchMessages(selectedConversation.otherPersonId);
            const interval = setInterval(() => {
                fetchMessages(selectedConversation.otherPersonId);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [selectedConversation]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadConversations = () => {
        if (user.role === 'patient') {
            // For patients: Show ALL doctors in the system
            const allDoctors = doctors.map(doctor => ({
                appointmentId: null,
                otherPersonId: doctor.id,
                otherPersonName: doctor.name,
                specialty: doctor.specialty || 'General',
                appointmentDate: null,
                lastMessage: '',
                unreadCount: 0
            }));
            setConversations(allDoctors);
        } else {
            // For doctors: Show ALL patients in the system
            // First, get unique patients from appointments
            const patientMap = new Map();
            
            appointments.forEach(app => {
                const patientId = app.patient?.id || app.patientId;
                const patientName = app.patient?.name || app.patientName || 'Patient';
                
                if (!patientMap.has(patientId)) {
                    patientMap.set(patientId, {
                        appointmentId: app.id,
                        otherPersonId: patientId,
                        otherPersonName: patientName,
                        appointmentDate: app.appointmentDate || app.date,
                        lastMessage: '',
                        unreadCount: 0
                    });
                }
            });
            
            const convos = Array.from(patientMap.values());
            setConversations(convos);
        }
    };

    const fetchMessages = async (otherPersonId) => {
        try {
            // Fetch messages between current user and the other person
            const res = await api.get(`/chat/between/${user.id}/${otherPersonId}`);
            if (res.data.success) {
                setMessages(res.data.data);
                
                // Load images with authentication
                res.data.data.forEach(async (msg) => {
                    if (msg.fileName && isImageFile(msg.fileType) && !imageUrls[msg.id]) {
                        loadImageWithAuth(msg.id, msg.fileUrl);
                    }
                });
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
            setMessages([]);
        }
    };

    const loadImageWithAuth = async (messageId, fileUrl) => {
        try {
            const response = await fetch(`http://localhost:8080${fileUrl}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('medvault_user')).token}`
                }
            });
            
            if (response.ok) {
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setImageUrls(prev => ({ ...prev, [messageId]: url }));
            }
        } catch (error) {
            console.error('Error loading image:', error);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !selectedFile) || !selectedConversation) return;

        try {
            if (selectedFile) {
                // Send message with file
                const formData = new FormData();
                formData.append('senderId', user.id);
                formData.append('receiverId', selectedConversation.otherPersonId);
                if (selectedConversation.appointmentId) {
                    formData.append('appointmentId', selectedConversation.appointmentId);
                }
                formData.append('message', newMessage.trim() || ''); // Empty string if no message
                formData.append('file', selectedFile);

                const res = await api.post('/chat/send-with-file', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                if (res.data.success) {
                    setMessages([...messages, res.data.data]);
                    setNewMessage('');
                    setSelectedFile(null);
                }
            } else {
                // Send text-only message
                const res = await api.post('/chat/send', {
                    senderId: user.id,
                    receiverId: selectedConversation.otherPersonId,
                    appointmentId: selectedConversation.appointmentId || null,
                    message: newMessage
                });

                if (res.data.success) {
                    setMessages([...messages, res.data.data]);
                    setNewMessage('');
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                alert('File size must be less than 10MB');
                return;
            }
            setSelectedFile(file);
        }
    };

    const removeSelectedFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const downloadFile = async (fileUrl, fileName) => {
        try {
            // Use fetch with credentials to download the file
            const response = await fetch(`http://localhost:8080${fileUrl}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('medvault_user')).token}`
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to download file');
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download file. Please try again.');
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const isImageFile = (fileType) => {
        return fileType && fileType.startsWith('image/');
    };

    const filteredConversations = conversations.filter(conv =>
        conv.otherPersonName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ padding: '2rem', maxWidth: '1600px', margin: '0 auto', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', minHeight: '100vh', borderRadius: '24px' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <MessageCircle size={40} style={{ color: '#667eea' }} />
                    Messages
                </h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '500' }}>Chat with your {user.role === 'patient' ? 'doctors' : 'patients'} in real-time</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '2rem', height: '700px' }}>
                {/* Conversations List */}
                <div style={{ padding: 0, display: 'flex', flexDirection: 'column', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ padding: '1.5rem', borderBottom: '2px solid #f1f5f9', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '1rem' }}>Conversations</h3>
                        <div style={{ position: 'relative' }}>
                            <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                placeholder="Search conversations..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.875rem 1rem 0.875rem 3rem',
                                    border: '2px solid #e2e8f0',
                                    borderRadius: '14px',
                                    fontSize: '0.95rem',
                                    fontWeight: '500',
                                    transition: 'all 0.3s ease',
                                    outline: 'none',
                                    background: 'white'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            />
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        {filteredConversations.length === 0 ? (
                            <div style={{ padding: '3rem 2rem', textAlign: 'center', color: '#94a3b8' }}>
                                <MessageCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                                <p style={{ fontSize: '1rem', fontWeight: '600' }}>No conversations yet</p>
                            </div>
                        ) : (
                            filteredConversations.map((conv) => (
                                <div
                                    key={conv.appointmentId}
                                    onClick={() => setSelectedConversation(conv)}
                                    style={{
                                        padding: '1.25rem 1.5rem',
                                        borderBottom: '1px solid #f1f5f9',
                                        cursor: 'pointer',
                                        backgroundColor: selectedConversation?.appointmentId === conv.appointmentId ? 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)' : 'white',
                                        transition: 'all 0.3s ease',
                                        position: 'relative'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (selectedConversation?.appointmentId !== conv.appointmentId) {
                                            e.currentTarget.style.backgroundColor = '#f8fafc';
                                            e.currentTarget.style.transform = 'translateX(4px)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (selectedConversation?.appointmentId !== conv.appointmentId) {
                                            e.currentTarget.style.backgroundColor = 'white';
                                            e.currentTarget.style.transform = 'translateX(0)';
                                        }
                                    }}
                                >
                                    {selectedConversation?.appointmentId === conv.appointmentId && (
                                        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} />
                                    )}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{
                                            width: '56px',
                                            height: '56px',
                                            borderRadius: '16px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                                            position: 'relative'
                                        }}>
                                            <User size={28} />
                                            <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '16px', height: '16px', borderRadius: '50%', background: '#10b981', border: '3px solid white' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: '0.25rem' }}>{conv.otherPersonName}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>
                                                {conv.specialty ? conv.specialty : (conv.appointmentDate ? `Appointment: ${conv.appointmentDate}` : 'Available to chat')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div style={{ padding: 0, display: 'flex', flexDirection: 'column', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0', overflow: 'hidden' }}>
                    {!selectedConversation ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)' }}>
                            <div style={{ textAlign: 'center' }}>
                                <MessageCircle size={80} style={{ marginBottom: '1.5rem', opacity: 0.3, color: '#667eea' }} />
                                <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>Select a conversation</p>
                                <p style={{ fontSize: '1rem', color: '#64748b' }}>Choose a conversation from the list to start messaging</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div style={{
                                padding: '1.5rem 2rem',
                                borderBottom: '2px solid #f1f5f9',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1.25rem',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)'
                            }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '16px',
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                                    position: 'relative'
                                }}>
                                    <User size={28} />
                                    <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '16px', height: '16px', borderRadius: '50%', background: '#10b981', border: '3px solid white' }} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1e293b' }}>
                                        {selectedConversation.otherPersonName}
                                    </h3>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b', fontWeight: '500', marginTop: '0.25rem' }}>
                                        {selectedConversation.specialty || (selectedConversation.appointmentDate ? `Appointment on ${selectedConversation.appointmentDate}` : 'Online now')}
                                    </p>
                                </div>
                            </div>

                            {/* Messages */}
                            <div style={{
                                flex: 1,
                                overflowY: 'auto',
                                padding: '2rem',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1.25rem'
                            }}>
                                {messages.length === 0 ? (
                                    <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '3rem' }}>
                                        <MessageCircle size={56} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                                        <p style={{ fontSize: '1.1rem', fontWeight: '600' }}>No messages yet</p>
                                        <p style={{ fontSize: '0.95rem' }}>Start the conversation!</p>
                                    </div>
                                ) : (
                                    messages.map((msg) => (
                                        <div
                                            key={msg.id}
                                            style={{
                                                alignSelf: msg.senderId === user.id ? 'flex-end' : 'flex-start',
                                                maxWidth: '65%',
                                                animation: 'fadeIn 0.3s ease'
                                            }}
                                        >
                                            <div style={{
                                                padding: '1rem 1.25rem',
                                                borderRadius: '18px',
                                                background: msg.senderId === user.id ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white',
                                                color: msg.senderId === user.id ? 'white' : '#1e293b',
                                                boxShadow: msg.senderId === user.id ? '0 4px 12px rgba(102, 126, 234, 0.3)' : '0 2px 8px rgba(0,0,0,0.08)',
                                                wordWrap: 'break-word',
                                                fontSize: '0.95rem',
                                                fontWeight: '500',
                                                lineHeight: '1.5',
                                                border: msg.senderId === user.id ? 'none' : '2px solid #f1f5f9'
                                            }}>
                                                {msg.message}
                                                
                                                {/* File Attachment */}
                                                {msg.fileName && (
                                                    <div style={{
                                                        marginTop: '0.5rem',
                                                        padding: '0.75rem',
                                                        borderRadius: '8px',
                                                        backgroundColor: msg.senderId === user.id ? 'rgba(255,255,255,0.2)' : '#f1f5f9',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem'
                                                    }}>
                                                        {isImageFile(msg.fileType) ? (
                                                            imageUrls[msg.id] ? (
                                                                <img 
                                                                    src={imageUrls[msg.id]}
                                                                    alt={msg.fileName}
                                                                    style={{
                                                                        maxWidth: '200px',
                                                                        maxHeight: '200px',
                                                                        borderRadius: '4px',
                                                                        cursor: 'pointer'
                                                                    }}
                                                                    onClick={() => window.open(imageUrls[msg.id], '_blank')}
                                                                />
                                                            ) : (
                                                                <div style={{ 
                                                                    padding: '1rem', 
                                                                    color: msg.senderId === user.id ? 'white' : '#64748b',
                                                                    fontSize: '0.85rem'
                                                                }}>
                                                                    Loading image...
                                                                </div>
                                                            )
                                                        ) : (
                                                            <>
                                                                <File size={20} style={{ color: msg.senderId === user.id ? 'white' : '#64748b' }} />
                                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                                    <div style={{ 
                                                                        fontSize: '0.85rem', 
                                                                        fontWeight: 500,
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        whiteSpace: 'nowrap'
                                                                    }}>
                                                                        {msg.fileName}
                                                                    </div>
                                                                    <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                                                                        {formatFileSize(msg.fileSize)}
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    onClick={() => downloadFile(msg.fileUrl, msg.fileName)}
                                                                    style={{
                                                                        background: 'none',
                                                                        border: 'none',
                                                                        cursor: 'pointer',
                                                                        padding: '0.25rem',
                                                                        color: msg.senderId === user.id ? 'white' : '#64748b'
                                                                    }}
                                                                >
                                                                    <Download size={18} />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{
                                                fontSize: '0.7rem',
                                                color: '#94a3b8',
                                                marginTop: '0.25rem',
                                                textAlign: msg.senderId === user.id ? 'right' : 'left'
                                            }}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <form onSubmit={sendMessage} style={{
                                padding: '1.5rem 2rem',
                                borderTop: '2px solid #f1f5f9',
                                backgroundColor: 'white'
                            }}>
                                {/* Selected File Preview */}
                                {selectedFile && (
                                    <div style={{
                                        marginBottom: '1rem',
                                        padding: '1rem 1.25rem',
                                        background: 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)',
                                        borderRadius: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
                                        border: '2px solid #c7d2fe'
                                    }}>
                                        <File size={24} style={{ color: '#667eea' }} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ 
                                                fontSize: '0.95rem', 
                                                fontWeight: 600,
                                                color: '#1e293b',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {selectedFile.name}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '500', marginTop: '0.25rem' }}>
                                                {formatFileSize(selectedFile.size)}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={removeSelectedFile}
                                            style={{
                                                background: 'white',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: '0.5rem',
                                                borderRadius: '8px',
                                                color: '#64748b',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                transition: 'all 0.3s ease'
                                            }}
                                            onMouseEnter={(e) => { e.target.style.background = '#f1f5f9'; }}
                                            onMouseLeave={(e) => { e.target.style.background = 'white'; }}
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                )}
                                
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileSelect}
                                        style={{ display: 'none' }}
                                        accept="image/*,.pdf,.doc,.docx,.txt"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        style={{
                                            padding: '1rem',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '14px',
                                            backgroundColor: 'white',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            color: '#667eea',
                                            transition: 'all 0.3s ease'
                                        }}
                                        title="Attach file"
                                        onMouseEnter={(e) => { e.target.style.borderColor = '#667eea'; e.target.style.background = '#f8fafc'; }}
                                        onMouseLeave={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.background = 'white'; }}
                                    >
                                        <Paperclip size={22} />
                                    </button>
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder={selectedFile ? "Add a message (optional)..." : "Type your message..."}
                                        style={{
                                            flex: 1,
                                            padding: '1rem 1.25rem',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '14px',
                                            fontSize: '0.95rem',
                                            fontWeight: '500',
                                            transition: 'all 0.3s ease',
                                            outline: 'none'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#667eea'}
                                        onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                    />
                                    <button
                                        type="submit"
                                        style={{
                                            padding: '1rem 2rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            borderRadius: '14px',
                                            border: 'none',
                                            background: (!newMessage.trim() && !selectedFile) ? '#cbd5e1' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            color: 'white',
                                            fontSize: '1rem',
                                            fontWeight: '700',
                                            cursor: (!newMessage.trim() && !selectedFile) ? 'not-allowed' : 'pointer',
                                            boxShadow: (!newMessage.trim() && !selectedFile) ? 'none' : '0 4px 12px rgba(102, 126, 234, 0.4)',
                                            transition: 'all 0.3s ease'
                                        }}
                                        disabled={!newMessage.trim() && !selectedFile}
                                        onMouseEnter={(e) => { if (newMessage.trim() || selectedFile) { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)'; } }}
                                        onMouseLeave={(e) => { if (newMessage.trim() || selectedFile) { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)'; } }}
                                    >
                                        <Send size={20} />
                                        Send
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Messages;
