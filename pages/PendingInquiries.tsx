import React, { useState } from 'react';
import { useDB } from '../services/db';
import { Card, Button, Input, Badge } from '../components/UI';
import { InquiryStatus, Inquiry } from '../types';
import { Check, Trash2, Phone, MapPin, Edit3, Search, MessageCircle } from 'lucide-react';

const PendingInquiries = () => {
  const { inquiries, deleteInquiry, confirmInquiry, updateInquiry } = useDB();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Inquiry>>({});

  const pendingList = inquiries.filter(
    i => i.status === InquiryStatus.PENDING && 
    (i.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     i.mobile.includes(searchTerm) ||
     i.location.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleStartEdit = (inquiry: Inquiry) => {
    setEditingId(inquiry.id);
    setEditForm(inquiry);
  };

  const handleSaveEdit = () => {
    if (editingId) {
      updateInquiry(editingId, editForm);
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-3 text-gray-500" size={18} />
          <Input 
            placeholder="Search by Name, Mobile, or Location..." 
            className="pl-10 mb-0" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-gold-500 text-sm">Total Pending: <b>{pendingList.length}</b></div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pendingList.length === 0 && (
          <div className="text-center py-20 text-gray-500 border border-dashed border-gray-800 rounded-xl">No pending inquiries found.</div>
        )}
        
        {pendingList.map((item) => (
          <Card key={item.id} className="hover:border-gold-500/50 transition-colors">
            {editingId === item.id ? (
              // Edit Mode
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="First Name" value={editForm.firstName} 
                    onChange={e => setEditForm({...editForm, firstName: e.target.value})} 
                  />
                  <Input 
                    label="Mobile" value={editForm.mobile} 
                    onChange={e => setEditForm({...editForm, mobile: e.target.value})} 
                  />
                  <Input 
                    label="Budget" type="number" value={editForm.budget} 
                    onChange={e => setEditForm({...editForm, budget: Number(e.target.value)})} 
                  />
                  <Input 
                    label="Location" value={editForm.location} 
                    onChange={e => setEditForm({...editForm, location: e.target.value})} 
                  />
                </div>
                <textarea 
                  className="w-full bg-black/30 border border-gold-900/50 rounded p-3 text-white"
                  value={editForm.details}
                  onChange={e => setEditForm({...editForm, details: e.target.value})}
                />
                <div className="flex gap-2 justify-end">
                  <Button onClick={handleSaveEdit}>Save Changes</Button>
                  <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              // View Mode
              <div className="flex flex-col lg:flex-row justify-between gap-6">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3 className="text-xl font-serif font-bold text-gold-200">{item.firstName} {item.surname}</h3>
                    <Badge variant="orange">Pending</Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-400 mb-4">
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-gold-600"/> 
                      <span>{item.mobile}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-gold-600"/> {item.location}
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-gold-600">₹</span> Budget: {item.budget.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-gold-600">Date:</span> {item.inquiryDate}
                    </div>
                  </div>
                  
                  {/* Communication Buttons */}
                  <div className="flex gap-2 mb-4">
                     <a href={`tel:${item.mobile}`} className="flex-1 md:flex-none flex justify-center items-center gap-1 text-xs bg-gold-500/10 text-gold-400 px-4 py-2 rounded border border-gold-500/30 hover:bg-gold-500/20 font-bold transition-colors">
                        <Phone size={14}/> Call
                     </a>
                     <a href={`https://wa.me/91${item.mobile}`} target="_blank" rel="noreferrer" className="flex-1 md:flex-none flex justify-center items-center gap-1 text-xs bg-green-500/10 text-green-400 px-4 py-2 rounded border border-green-500/30 hover:bg-green-500/20 font-bold transition-colors">
                        <MessageCircle size={14}/> WhatsApp
                     </a>
                  </div>

                  <p className="text-sm text-gray-300 bg-black/20 p-3 rounded border-l-2 border-gold-700 shadow-inner">
                    {item.details}
                  </p>
                </div>

                <div className="flex flex-row lg:flex-col justify-end gap-2 w-full lg:w-auto mt-4 lg:mt-0 border-t lg:border-t-0 lg:border-l border-gold-900/20 pt-4 lg:pt-0 lg:pl-6">
                   <Button onClick={() => confirmInquiry(item.id)} className="flex-1 lg:flex-none lg:w-36" icon={<Check size={16}/>}>
                     Confirm
                   </Button>
                   <Button variant="secondary" onClick={() => handleStartEdit(item)} className="flex-1 lg:flex-none lg:w-36" icon={<Edit3 size={16}/>}>
                     Edit
                   </Button>
                   <Button variant="danger" onClick={() => deleteInquiry(item.id)} className="flex-1 lg:flex-none lg:w-36" icon={<Trash2 size={16}/>}>
                     Delete
                   </Button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PendingInquiries;