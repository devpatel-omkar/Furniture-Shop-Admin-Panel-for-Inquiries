import React, { useState } from 'react';
import { useDB } from '../services/db';
import { Card, Button, Input, Select, Badge } from '../components/UI';
import { InquiryStatus, WorkStatus, Inquiry, Estimate, PaymentMode } from '../types';
import { ChevronDown, ChevronUp, DollarSign, Hammer, Save, Plus, Phone, MessageCircle, MapPin, Calendar, Info } from 'lucide-react';

const ProjectCard: React.FC<{ inquiry: Inquiry }> = ({ inquiry }) => {
  const { updateInquiry, addPayment, updateEstimate } = useDB();
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'ESTIMATE' | 'PAYMENTS'>('ESTIMATE');
  
  // Estimate Form State
  const [estForm, setEstForm] = useState<Estimate>(inquiry.estimate || {
    materialCost: 0, labourCost: 0, transportCost: 0, finishType: 'Laminate', extraCharges: 0, taxPercent: 0
  });
  
  // Payment Form State
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<PaymentMode>(PaymentMode.UPI);
  const [payNote, setPayNote] = useState('');

  // Calculations
  const subTotal = Number(estForm.materialCost) + Number(estForm.labourCost) + Number(estForm.transportCost) + Number(estForm.extraCharges);
  const taxAmt = subTotal * (estForm.taxPercent / 100);
  const grandTotal = subTotal + taxAmt;
  
  const totalPaid = inquiry.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
  const pendingAmt = grandTotal - totalPaid;

  const handleSaveEstimate = () => {
    updateEstimate(inquiry.id, estForm);
  };

  const handleAddPayment = () => {
    if (!payAmount) return;
    addPayment(inquiry.id, {
      amount: Number(payAmount),
      date: new Date().toISOString().split('T')[0],
      mode: payMode,
      notes: payNote
    });
    setPayAmount('');
    setPayNote('');
  };

  const updateWorkStatus = (status: string) => {
    updateInquiry(inquiry.id, { workStatus: status as WorkStatus });
  };

  return (
    <Card className={`border-l-4 ${pendingAmt > 0 && inquiry.estimate ? 'border-l-red-500' : 'border-l-emerald-500'} transition-all`}>
      {/* Header Summary */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer" onClick={() => setExpanded(!expanded)}>
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between md:justify-start gap-3">
               <h3 className="text-lg font-serif font-bold text-gold-100">{inquiry.firstName} {inquiry.surname}</h3>
               <div className="flex gap-3 md:hidden items-center">
                 {pendingAmt > 0 && inquiry.estimate && <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>}
                 <button className="text-gold-500 bg-gold-500/10 p-1 rounded-full">
                    {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                 </button>
               </div>
            </div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge variant="green">Active</Badge>
              {pendingAmt > 0 && inquiry.estimate && <Badge variant="red">Payment Pending</Badge>}
              <div className="flex items-center gap-1 text-sm text-gray-400 ml-1">
                 <MapPin size={12} className="text-gold-600" />
                 <span className="truncate max-w-[200px]">{inquiry.location}</span>
              </div>
            </div>
            
            {/* Mobile Short Info */}
            <div className="text-sm text-gray-500 mt-2 block md:hidden line-clamp-1">
              {inquiry.details}
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <div className="text-[10px] text-gold-500 uppercase tracking-wider">Work Status</div>
              <div className="text-sm font-bold text-white">{inquiry.workStatus || 'Not Started'}</div>
            </div>
            <div className="text-right">
               <div className="text-[10px] text-gold-500 uppercase tracking-wider">Pending</div>
               <div className="text-sm font-bold text-red-400">₹{pendingAmt.toLocaleString()}</div>
            </div>
            <button className="text-gold-500 hover:bg-gold-500/10 p-2 rounded-full transition-colors">
              {expanded ? <ChevronUp /> : <ChevronDown />}
            </button>
          </div>
        </div>
        
        {/* Quick Actions (Call/WA) - Always Visible on Mobile, Hidden on Desktop until expanded */}
        <div className={`flex gap-2 ${expanded ? 'hidden md:flex' : 'flex'} md:hidden`}>
           <a href={`tel:${inquiry.mobile}`} onClick={(e) => e.stopPropagation()} className="flex-1 bg-gold-500/20 text-gold-400 border border-gold-500/40 py-2.5 rounded flex justify-center items-center gap-2 text-sm font-bold active:bg-gold-500/30 transition-colors">
              <Phone size={16} /> Call
           </a>
           <a href={`https://wa.me/91${inquiry.mobile}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="flex-1 bg-green-500/20 text-green-400 border border-green-500/40 py-2.5 rounded flex justify-center items-center gap-2 text-sm font-bold active:bg-green-500/30 transition-colors">
              <MessageCircle size={16} /> WhatsApp
           </a>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="mt-6 pt-6 border-t border-gold-900/30 animate-in fade-in slide-in-from-top-4">
          
          {/* Full Details Section - Improved for Mobile Visibility */}
          <div className="bg-metallic-900/50 border border-gold-900/30 rounded-lg p-4 mb-6 grid grid-cols-1 lg:grid-cols-2 gap-6 shadow-inner">
            <div>
              <h4 className="text-xs font-bold text-gold-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                Customer & Contact
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                   <span className="text-gray-300 font-bold text-lg">{inquiry.firstName} {inquiry.surname}</span>
                </div>
                <div className="flex items-center gap-2 text-gold-200 font-mono bg-black/30 p-2 rounded w-fit">
                  <Phone size={16} className="text-gold-500"/> 
                  <span>{inquiry.mobile}</span>
                </div>
                
                {/* Desktop Action Buttons (Duplicate for convenience) */}
                <div className="hidden md:flex gap-3 mt-4">
                   <a href={`tel:${inquiry.mobile}`} className="flex-1 bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 border border-gold-500/30 py-2 rounded flex justify-center items-center gap-2 transition-colors text-sm font-bold">
                      <Phone size={14} /> Call Customer
                   </a>
                   <a href={`https://wa.me/91${inquiry.mobile}`} target="_blank" rel="noreferrer" className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/30 py-2 rounded flex justify-center items-center gap-2 transition-colors text-sm font-bold">
                      <MessageCircle size={14} /> Open WhatsApp
                   </a>
                </div>
              </div>
            </div>

            <div className="border-t lg:border-t-0 lg:border-l border-gold-900/30 pt-4 lg:pt-0 lg:pl-6">
               <h4 className="text-xs font-bold text-gold-500 uppercase tracking-wider mb-2">Project Details</h4>
               <div className="space-y-3 text-sm text-gray-300">
                 <p className="flex items-center gap-2 bg-black/20 p-2 rounded border border-white/5"><MapPin size={14} className="text-gold-600 shrink-0"/> <span>{inquiry.location}</span></p>
                 <p className="flex items-center gap-2"><span className="text-gray-500 w-20 inline-block shrink-0">Budget:</span> <span className="text-white">₹{inquiry.budget.toLocaleString()}</span></p>
                 <p className="flex items-center gap-2"><span className="text-gray-500 w-20 inline-block shrink-0">Date:</span> <span className="text-white">{inquiry.inquiryDate}</span></p>
                 
                 {/* Explicit Details Box */}
                 <div className="mt-4">
                   <p className="text-xs text-gray-500 uppercase mb-2 font-bold">Requirement Description</p>
                   <div className="bg-black/40 p-4 rounded-lg border border-gold-500/20 text-gold-100/90 leading-relaxed whitespace-pre-wrap text-base shadow-inner">
                     {inquiry.details}
                   </div>
                 </div>
               </div>
            </div>
          </div>

          {/* Work Status Bar */}
          <div className="flex flex-col md:flex-row flex-wrap gap-3 mb-6 bg-black/20 p-4 rounded-lg border border-white/5">
             <span className="text-xs text-gray-400 self-center md:mr-2 mb-2 md:mb-0 uppercase tracking-wide font-bold">Update Status:</span>
             <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {Object.values(WorkStatus).map(status => (
                <button 
                  key={status}
                  onClick={(e) => { e.stopPropagation(); updateWorkStatus(status); }}
                  className={`flex-1 md:flex-none px-4 py-2 md:py-1.5 rounded text-xs border transition-all ${inquiry.workStatus === status ? 'bg-gold-500 text-black border-gold-500 font-bold shadow-[0_0_10px_rgba(230,167,21,0.3)]' : 'border-gray-700 text-gray-400 hover:border-gold-500 bg-black/40'}`}
                >
                  {status}
                </button>
              ))}
             </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gold-900/30 mb-6 overflow-x-auto">
            <button 
              onClick={() => setActiveTab('ESTIMATE')}
              className={`flex-1 md:flex-none px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'ESTIMATE' ? 'border-gold-500 text-gold-400 bg-gold-500/5' : 'border-transparent text-gray-500 hover:text-gold-200'}`}
            >
              Project Estimate
            </button>
            <button 
              onClick={() => setActiveTab('PAYMENTS')}
              className={`flex-1 md:flex-none px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'PAYMENTS' ? 'border-gold-500 text-gold-400 bg-gold-500/5' : 'border-transparent text-gray-500 hover:text-gold-200'}`}
            >
              Payments ({inquiry.payments?.length || 0})
            </button>
          </div>

          {activeTab === 'ESTIMATE' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-left-4 duration-300">
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Material Cost" type="number" value={estForm.materialCost} onChange={e => setEstForm({...estForm, materialCost: Number(e.target.value)})}/>
                <Input label="Labour Cost" type="number" value={estForm.labourCost} onChange={e => setEstForm({...estForm, labourCost: Number(e.target.value)})}/>
                <Input label="Transport" type="number" value={estForm.transportCost} onChange={e => setEstForm({...estForm, transportCost: Number(e.target.value)})}/>
                <Input label="Extra Charges" type="number" value={estForm.extraCharges} onChange={e => setEstForm({...estForm, extraCharges: Number(e.target.value)})}/>
                <Input label="Tax %" type="number" value={estForm.taxPercent} onChange={e => setEstForm({...estForm, taxPercent: Number(e.target.value)})}/>
                <Input label="Finish Type" value={estForm.finishType} onChange={e => setEstForm({...estForm, finishType: e.target.value})}/>
              </div>
              <div className="bg-metallic-900 p-6 rounded-lg border border-gold-900/50 h-fit shadow-xl">
                <h4 className="text-gold-500 font-serif mb-4 border-b border-gold-900 pb-2 text-lg">Cost Summary</h4>
                <div className="space-y-3 text-sm text-gray-300">
                  <div className="flex justify-between"><span>Subtotal:</span> <span>₹{subTotal.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>Tax ({estForm.taxPercent}%):</span> <span>₹{taxAmt.toLocaleString()}</span></div>
                  <div className="flex justify-between text-gold-200 font-bold text-xl border-t border-gray-700 pt-3 mt-2">
                    <span>Total:</span> <span>₹{grandTotal.toLocaleString()}</span>
                  </div>
                </div>
                <Button onClick={handleSaveEstimate} className="w-full mt-6 py-3" icon={<Save size={18}/>}>Update Estimate</Button>
              </div>
            </div>
          )}

          {activeTab === 'PAYMENTS' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-right-4 duration-300">
               {/* History */}
               <div className="lg:col-span-2 space-y-3 order-2 lg:order-1">
                  <h4 className="text-sm uppercase text-gray-500 mb-2 font-bold">Transaction History</h4>
                  {inquiry.payments?.length === 0 && <p className="text-gray-600 text-sm italic bg-black/20 p-4 rounded text-center">No payments recorded yet.</p>}
                  {inquiry.payments?.map((p) => (
                    <div key={p.id} className="flex justify-between items-center bg-black/30 p-4 rounded-lg border border-gray-800 hover:border-gold-500/30 transition-colors">
                       <div>
                         <div className="text-gold-100 font-bold text-lg">₹{p.amount.toLocaleString()}</div>
                         <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                            <Calendar size={10} /> {p.date} <span className="text-gold-600">•</span> {p.mode}
                         </div>
                       </div>
                       <div className="text-xs text-gray-400 max-w-[150px] text-right italic">"{p.notes}"</div>
                    </div>
                  ))}
                  <div className="mt-4 pt-4 border-t border-gray-800 flex justify-between items-center bg-emerald-900/10 p-4 rounded border border-emerald-900/30">
                     <span className="text-gray-400">Total Paid:</span>
                     <span className="text-emerald-400 font-bold text-xl">₹{totalPaid.toLocaleString()}</span>
                  </div>
               </div>

               {/* Add New */}
               <div className="bg-metallic-900 p-6 rounded-lg border border-gold-900/50 h-fit order-1 lg:order-2 shadow-xl">
                 <h4 className="text-gold-500 font-serif mb-4 border-b border-gold-900 pb-2 text-lg">Record Payment</h4>
                 <Input label="Amount" type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} placeholder="₹"/>
                 <Select 
                    label="Mode"
                    value={payMode}
                    onChange={e => setPayMode(e.target.value as PaymentMode)}
                    options={Object.values(PaymentMode).map(m => ({ label: m, value: m }))}
                 />
                 <Input label="Notes" value={payNote} onChange={e => setPayNote(e.target.value)} placeholder="Optional"/>
                 <Button onClick={handleAddPayment} className="w-full mt-4 py-3" icon={<Plus size={18}/>}>Add Payment</Button>
               </div>
            </div>
          )}

        </div>
      )}
    </Card>
  );
};

const ConfirmedInquiries = () => {
  const { inquiries } = useDB();
  const confirmedList = inquiries.filter(i => i.status === InquiryStatus.CONFIRMED);

  return (
    <div className="space-y-6">
      <h2 className="text-gold-400 text-sm uppercase tracking-widest border-b border-gold-900/30 pb-2 mb-6">Active Projects ({confirmedList.length})</h2>
      <div className="grid grid-cols-1 gap-4">
        {confirmedList.length === 0 && <div className="text-center text-gray-500 py-10 border border-dashed border-gray-800 rounded-xl">No active projects found.</div>}
        {confirmedList.map(item => (
          <ProjectCard key={item.id} inquiry={item} />
        ))}
      </div>
    </div>
  );
};

export default ConfirmedInquiries;