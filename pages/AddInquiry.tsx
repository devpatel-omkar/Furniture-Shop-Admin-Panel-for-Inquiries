import React, { useState } from 'react';
import { useDB } from '../services/db';
import { Card, Input, Button } from '../components/UI';
import { Save, RotateCcw } from 'lucide-react';
import { ViewState } from '../types';

const AddInquiry = ({ onViewChange }: { onViewChange: (view: ViewState) => void }) => {
  const { addInquiry } = useDB();
  
  const initialForm = {
    firstName: '',
    surname: '',
    mobile: '',
    budget: '',
    location: '',
    details: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInquiry({
      ...formData,
      budget: Number(formData.budget) || 0
    });
    onViewChange('PENDING_INQUIRIES');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card title="Add New Inquiry">
        <form onSubmit={handleSubmit} className="space-y-6 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="First Name" 
              name="firstName" 
              value={formData.firstName} 
              onChange={handleChange} 
              required 
              placeholder="Enter first name"
            />
            <Input 
              label="Surname" 
              name="surname" 
              value={formData.surname} 
              onChange={handleChange} 
              required 
              placeholder="Enter surname"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Mobile Number" 
              name="mobile" 
              type="tel"
              value={formData.mobile} 
              onChange={handleChange} 
              required 
              placeholder="10-digit mobile number"
              maxLength={10}
            />
            <Input 
              label="Estimated Budget (₹)" 
              name="budget" 
              type="number"
              value={formData.budget} 
              onChange={handleChange} 
              placeholder="e.g., 50000"
            />
          </div>

          <Input 
            label="Site Location" 
            name="location" 
            value={formData.location} 
            onChange={handleChange} 
            required 
            placeholder="Area, Building Name, City"
          />

          <div>
             <label className="block text-xs font-medium text-gold-500/80 uppercase tracking-wider mb-1.5 ml-1">Inquiry Details</label>
             <textarea
                name="details"
                value={formData.details}
                onChange={handleChange}
                rows={4}
                className="w-full bg-metallic-900/50 border border-gold-900/50 rounded-lg px-4 py-3 text-gold-100 placeholder-gold-900/50 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all backdrop-blur-sm"
                placeholder="Describe the requirements (e.g. Modular Kitchen, Wardrobe, etc.)"
             ></textarea>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t border-gold-900/30">
            <Button type="submit" icon={<Save size={18} />}>
              Submit Inquiry
            </Button>
            <Button type="button" variant="outline" icon={<RotateCcw size={18} />} onClick={() => setFormData(initialForm)}>
              Reset
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddInquiry;