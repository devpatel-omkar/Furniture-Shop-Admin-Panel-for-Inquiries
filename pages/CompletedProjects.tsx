
import React, { useState } from 'react';
import { useDB } from '../services/db';
import { Card, Badge, Button } from '../components/UI';
import { InquiryStatus, WorkStatus, Inquiry } from '../types';
import { Download, MapPin, Calendar, IndianRupee, CheckCircle, FileText, User, Trash2, RotateCcw, Image as ImageIcon, Upload, X, ChevronDown, ChevronUp } from 'lucide-react';

const CompletedProjectCard: React.FC<{ inquiry: Inquiry }> = ({ inquiry }) => {
  const { updateInquiry, deleteInquiry } = useDB();
  const [expanded, setExpanded] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Calculations
  const subtotal = (inquiry.estimate?.materialCost || 0) + (inquiry.estimate?.labourCost || 0) + (inquiry.estimate?.transportCost || 0) + (inquiry.estimate?.extraCharges || 0);
  const taxAmt = subtotal * ((inquiry.estimate?.taxPercent || 0) / 100);
  const totalEst = subtotal + taxAmt;
  const paid = inquiry.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
  const due = totalEst - paid;

  // Handlers
  const handleRevertStatus = async () => {
    if (window.confirm("Move this project back to Active/In Progress?")) {
      await updateInquiry(inquiry.id, {
        status: InquiryStatus.CONFIRMED,
        workStatus: WorkStatus.IN_PROGRESS,
        completionDate: null // Signal to delete the field in db service
      });
    }
  };

  const handleDelete = async () => {
    await deleteInquiry(inquiry.id);
  };

  const handleDownloadInvoice = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const htmlContent = `
      <html>
        <head>
          <title>Invoice - ${inquiry.firstName} ${inquiry.surname}</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; max-width: 800px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e6a715; padding-bottom: 20px; margin-bottom: 30px; }
            .logo-container { display: flex; align-items: center; gap: 15px; }
            .logo { width: 80px; height: 80px; border-radius: 8px; object-fit: cover; }
            .company-info h1 { color: #c8850d; margin: 0; font-size: 24px; text-transform: uppercase; }
            .company-info p { margin: 2px 0; font-size: 12px; color: #666; }
            .invoice-details { text-align: right; }
            .bill-to { margin-bottom: 30px; background: #f9f9f9; padding: 20px; border-radius: 8px; }
            .bill-to h3 { margin-top: 0; color: #c8850d; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #fbf5d4; color: #834d13; }
            .totals { width: 100%; display: flex; justify-content: flex-end; }
            .totals-box { width: 300px; }
            .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
            .grand-total { font-size: 18px; font-weight: bold; color: #c8850d; border-top: 2px solid #e6a715; padding-top: 10px; margin-top: 10px; }
            .paid-badge { color: green; font-weight: bold; border: 1px solid green; padding: 5px 10px; border-radius: 4px; display: inline-block; margin-top: 10px; }
            .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo-container">
              <img src="https://i.imgur.com/1wJ5M5r.jpeg" class="logo" alt="Omkar Logo" />
              <div class="company-info">
                <h1>Omkar Furniture</h1>
                <p>PVC & Wooden Furniture Specialists</p>
                <p>Phone: +91 98765 43210</p>
              </div>
            </div>
            <div class="invoice-details">
              <h2>INVOICE</h2>
              <p>Date: ${new Date().toLocaleDateString()}</p>
              <p>Project ID: #${inquiry.id.substr(0, 6).toUpperCase()}</p>
            </div>
          </div>

          <div class="bill-to">
            <h3>Bill To:</h3>
            <p><strong>${inquiry.firstName} ${inquiry.surname}</strong></p>
            <p>${inquiry.mobile}</p>
            <p>${inquiry.location}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Material Cost</td>
                <td style="text-align: right;">₹${inquiry.estimate?.materialCost.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Labour Charges</td>
                <td style="text-align: right;">₹${inquiry.estimate?.labourCost.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Transport</td>
                <td style="text-align: right;">₹${inquiry.estimate?.transportCost.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Extra Charges & Fittings</td>
                <td style="text-align: right;">₹${inquiry.estimate?.extraCharges.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-box">
              <div class="totals-row">
                <span>Subtotal:</span>
                <span>₹${subtotal.toLocaleString()}</span>
              </div>
              <div class="totals-row">
                <span>Tax (${inquiry.estimate?.taxPercent}%):</span>
                <span>₹${taxAmt.toLocaleString()}</span>
              </div>
              <div class="totals-row grand-total">
                <span>Total Amount:</span>
                <span>₹${totalEst.toLocaleString()}</span>
              </div>
              <div class="totals-row" style="color: green;">
                <span>Amount Paid:</span>
                <span>- ₹${paid.toLocaleString()}</span>
              </div>
              <div class="totals-row" style="font-weight: bold;">
                <span>Balance Due:</span>
                <span>₹${Math.max(0, due).toLocaleString()}</span>
              </div>
              <div style="text-align: right;">
                 ${due <= 0 ? '<span class="paid-badge">PAID IN FULL</span>' : ''}
              </div>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for choosing Omkar PVC & Wooden Furniture!</p>
            <p>This is a computer-generated invoice.</p>
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const currentImages = inquiry.images || [];
      await updateInquiry(inquiry.id, {
        images: [...currentImages, base64String]
      });
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteImage = async (indexToDelete: number) => {
    if(!window.confirm("Delete this image?")) return;
    const currentImages = inquiry.images || [];
    const newImages = currentImages.filter((_, index) => index !== indexToDelete);
    await updateInquiry(inquiry.id, { images: newImages });
  };

  return (
    <Card className="border-l-4 border-l-gold-500 relative transition-all duration-300">
      {/* Header / Summary View */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-serif font-bold text-gold-200">{inquiry.firstName} {inquiry.surname}</h3>
            <Badge variant="gold">Completed</Badge>
            <button className="md:hidden text-gold-500 bg-gold-500/10 p-1 rounded-full ml-auto">
              {expanded ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-400 mt-1">
            <div className="flex items-center gap-1"><MapPin size={12}/> {inquiry.location}</div>
            <div className="flex items-center gap-1"><Calendar size={12}/> {inquiry.completionDate}</div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-right">
           <div>
              <div className="text-[10px] text-gray-500 uppercase">Total Value</div>
              <div className="text-gold-100 font-bold">₹{totalEst.toLocaleString()}</div>
           </div>
           <div>
              <div className="text-[10px] text-gray-500 uppercase">Paid</div>
              <div className="text-emerald-400 font-bold">₹{paid.toLocaleString()}</div>
           </div>
           <button className="text-gold-500 bg-gold-500/10 p-2 rounded-full hover:bg-gold-500/20">
              {expanded ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
           </button>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="mt-6 pt-6 border-t border-gold-900/30 animate-in fade-in slide-in-from-top-2">
          
          {/* Image Gallery */}
          <div className="mb-8">
             <div className="flex justify-between items-end mb-4 border-b border-gold-900/30 pb-2">
               <h4 className="text-gold-400 font-serif text-sm uppercase tracking-wider flex items-center gap-2">
                 <ImageIcon size={16}/> Reference Images
               </h4>
               <label className="cursor-pointer bg-metallic-700 hover:bg-metallic-600 text-gold-100 text-xs px-3 py-1.5 rounded flex items-center gap-2 transition-colors border border-gold-500/20">
                  <Upload size={12}/> {uploading ? 'Uploading...' : 'Upload Photo'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
               </label>
             </div>
             
             {(!inquiry.images || inquiry.images.length === 0) ? (
               <div className="bg-black/20 border border-dashed border-gray-800 rounded-lg p-6 text-center text-gray-600 text-sm italic">
                 No reference images uploaded.
               </div>
             ) : (
               <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                 {inquiry.images.map((img, idx) => (
                   <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-gold-900/50 bg-black">
                      <img src={img} alt={`Project Ref ${idx}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"/>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <button onClick={() => handleDeleteImage(idx)} className="bg-red-500/20 hover:bg-red-500/80 text-red-200 p-2 rounded-full backdrop-blur-sm transition-all">
                           <Trash2 size={16}/>
                         </button>
                      </div>
                   </div>
                 ))}
               </div>
             )}
          </div>

          {/* Admin Actions */}
          <div className="bg-metallic-900/50 p-4 rounded-lg border border-gold-900/30">
            <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Admin Controls</h4>
            <div className="flex flex-col md:flex-row gap-4">
               <Button 
                  variant="secondary" 
                  icon={<RotateCcw size={16}/>} 
                  onClick={handleRevertStatus}
                  className="text-sm"
               >
                 Revert to Active
               </Button>
               
               <Button 
                  variant="danger" 
                  icon={<Trash2 size={16}/>} 
                  onClick={handleDelete}
                  className="text-sm"
               >
                 Delete
               </Button>

               <div className="flex-1 text-right md:block">
                  <Button variant="outline" icon={<Download size={16} />} className="text-sm w-full md:w-auto" onClick={handleDownloadInvoice}>
                    Download Invoice
                  </Button>
               </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

const CompletedProjects = () => {
  const { inquiries } = useDB();
  const completedList = inquiries.filter(i => i.status === InquiryStatus.COMPLETED);

  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gold-900/30 pb-4 mb-6">
          <div>
            <h2 className="text-gold-100 text-xl font-serif font-bold tracking-wide">Completed Archive</h2>
            <p className="text-xs text-gold-500 uppercase tracking-widest mt-1">Total Projects: {completedList.length}</p>
          </div>
       </div>

       {completedList.length === 0 && (
         <div className="text-center text-gray-500 py-20 border border-dashed border-gray-800 rounded-xl bg-black/20 flex flex-col items-center gap-4">
            <div className="p-4 bg-metallic-800 rounded-full text-gold-600/50"><FileText size={40} /></div>
            <p>No completed projects found in the archives.</p>
         </div>
       )}

       <div className="flex flex-col gap-4">
          {completedList.map(item => (
             <CompletedProjectCard key={item.id} inquiry={item} />
          ))}
       </div>
    </div>
  );
};

export default CompletedProjects;
