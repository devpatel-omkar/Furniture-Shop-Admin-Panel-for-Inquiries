import React from 'react';
import { useDB } from '../services/db';
import { Card, Button } from '../components/UI';
import { IndianRupee, Users, Clock, CheckCircle, AlertCircle, ArrowRight, Plus } from 'lucide-react';
import { ViewState, InquiryStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const StatCard = ({ title, value, icon, colorClass, sub }: any) => (
  <Card className="relative overflow-hidden group">
    <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${colorClass}`}>
      {React.cloneElement(icon, { size: 80 })}
    </div>
    <div className="relative z-10">
      <div className={`inline-flex p-3 rounded-lg mb-4 bg-white/5 ${colorClass}`}>
        {icon}
      </div>
      <h4 className="text-gold-400/80 uppercase tracking-wide text-xs font-bold mb-1">{title}</h4>
      <div className="text-3xl font-serif font-bold text-gold-100">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-2">{sub}</div>}
    </div>
  </Card>
);

const Dashboard = ({ onChangeView }: { onChangeView: (view: ViewState) => void }) => {
  const { inquiries, getFinancials } = useDB();
  const financials = getFinancials();

  const stats = {
    total: inquiries.length,
    pending: inquiries.filter(i => i.status === InquiryStatus.PENDING).length,
    confirmed: inquiries.filter(i => i.status === InquiryStatus.CONFIRMED).length,
    completed: inquiries.filter(i => i.status === InquiryStatus.COMPLETED).length,
    revenue: financials.totalRevenue,
    pendingPayment: financials.pendingPayments
  };

  const chartData = [
    { name: 'Pending', value: stats.pending, color: '#eec236' },
    { name: 'Active', value: stats.confirmed, color: '#22c55e' },
    { name: 'Done', value: stats.completed, color: '#3b82f6' },
  ];

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8">
      {/* Header Action */}
      <div className="flex justify-end">
        <Button icon={<Plus size={18} />} onClick={() => onChangeView('ADD_INQUIRY')}>
          Add New Inquiry
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Inquiries" 
          value={stats.total} 
          icon={<Users className="text-blue-400" />} 
          colorClass="text-blue-400"
          sub="All time records"
        />
        <StatCard 
          title="Pending Actions" 
          value={stats.pending} 
          icon={<Clock className="text-orange-400" />} 
          colorClass="text-orange-400"
          sub="Needs follow up"
        />
        <StatCard 
          title="Work In Progress" 
          value={stats.confirmed} 
          icon={<CheckCircle className="text-emerald-400" />} 
          colorClass="text-emerald-400"
          sub="Currently active sites"
        />
        <StatCard 
          title="Pending Payments" 
          value={formatCurrency(stats.pendingPayment)} 
          icon={<AlertCircle className="text-red-400" />} 
          colorClass="text-red-400"
          sub="From confirmed projects"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Activity / Inquiries List */}
        <div className="lg:col-span-2">
          <Card title="Recent Inquiries" action={
            <button onClick={() => onChangeView('PENDING_INQUIRIES')} className="text-xs text-gold-500 hover:underline flex items-center gap-1">
              View All <ArrowRight size={12}/>
            </button>
          }>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gold-100">
                <thead className="text-xs uppercase bg-white/5 text-gold-500">
                  <tr>
                    <th className="p-3 rounded-l-lg">Name</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 rounded-r-lg text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold-900/30">
                  {inquiries.slice(0, 5).map((inq) => (
                    <tr key={inq.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-medium">
                        {inq.firstName} {inq.surname}
                        <div className="text-[10px] text-gray-500">{inq.mobile}</div>
                      </td>
                      <td className="p-3 text-gray-400">{inq.inquiryDate}</td>
                      <td className="p-3">
                        <span className={`text-xs px-2 py-1 rounded border ${
                          inq.status === 'Pending' ? 'border-orange-500/30 text-orange-400 bg-orange-500/10' :
                          inq.status === 'Confirmed' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                          'border-blue-500/30 text-blue-400 bg-blue-500/10'
                        }`}>
                          {inq.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button className="text-gold-500 hover:text-gold-300">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Charts / Summary */}
        <div className="space-y-6">
          <Card title="Status Overview">
             <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#a0610e" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #a0610e', borderRadius: '8px', color: '#fbf5d4' }}
                      cursor={{fill: 'transparent'}}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>
          
          <div className="bg-gradient-to-br from-metallic-800 to-black border border-gold-900 p-6 rounded-xl">
             <div className="text-gold-500 text-sm font-medium mb-1">Total Revenue Collected</div>
             <div className="text-3xl font-serif font-bold text-gold-100">{formatCurrency(stats.revenue)}</div>
             <div className="mt-4 h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-gold-400 to-gold-700 w-3/4"></div>
             </div>
             <div className="text-xs text-gray-500 mt-2">Target: ₹50,00,000</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;