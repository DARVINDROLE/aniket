'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Crown,
  Search,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  UserPlus,
  MoreVertical
} from 'lucide-react';

interface PremiumMember {
  id: string;
  user_id: string;
  start_date: string;
  expiry_date: string;
  is_active: boolean;
  plan_type: string;
  created_at: string;
  profiles?: {
    name: string;
    email: string;
    avatar_url: string;
  };
}

export default function PremiumPage() {
  const [members, setMembers] = useState<PremiumMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState<string | null>(null);
  const [fetchMethod, setFetchMethod] = useState<'full' | 'simple' | 'api' | null>(null);

  useEffect(() => {
    fetchPremiumMembers();
  }, []);

  const fetchPremiumMembers = async () => {
    setError(null);
    setFetchMethod(null);
    try {
      // Use API route to avoid RLS issues
      const response = await fetch('/api/premium-members');
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
        setMembers([]);
      } else {
        setMembers(data.members || []);
        setFetchMethod('api');
      }
    } catch (err: any) {
      console.error('Error fetching premium members:', err);
      setError(err.message || 'Failed to fetch premium members');
    } finally {
      setLoading(false);
    }
  };

  const updateMembership = async (memberId: string, updates: Partial<PremiumMember>) => {
    try {
      const { error } = await supabase
        .from('premium_memberships')
        .update(updates)
        .eq('id', memberId);

      if (error) throw error;
      fetchPremiumMembers();
    } catch (error) {
      console.error('Error updating membership:', error);
    }
  };

  const filteredMembers = members.filter(member => {
    const userName = member.profiles?.name?.toLowerCase() || '';
    const userEmail = member.profiles?.email?.toLowerCase() || '';
    const matchesSearch = 
      userName.includes(searchTerm.toLowerCase()) ||
      userEmail.includes(searchTerm.toLowerCase());
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && member.is_active) ||
      (statusFilter === 'expired' && !member.is_active);
    return matchesSearch && matchesStatus;
  });

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isExpiringSoon = (expiryDate: string) => {
    const daysLeft = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 7 && daysLeft > 0;
  };

  const isExpired = (expiryDate: string) => {
    return new Date(expiryDate).getTime() < Date.now();
  };

  const stats = {
    total: members.length,
    active: members.filter(m => m.is_active && !isExpired(m.expiry_date)).length,
    expiringSoon: members.filter(m => m.is_active && isExpiringSoon(m.expiry_date)).length,
    revenue: members.length * 99, // Assuming $99/month average
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Premium Members</h1>
          <p className="text-gray-500 mt-1">Manage premium membership plans</p>
        </div>
      </div>

      {/* Stats */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm font-medium">Error: {error}</p>
          {fetchMethod === 'simple' && (
            <p className="text-red-600 text-xs mt-1">Note: Showing data without user profile details due to database relationship issue.</p>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100">Total Members</p>
              <p className="text-4xl font-bold mt-1">{stats.total}</p>
            </div>
            <Crown className="w-12 h-12 text-amber-200" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Members</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.active}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Expiring Soon</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{stats.expiringSoon}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Monthly Revenue</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">${stats.revenue}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* Premium Benefits Info */}
      <div className="bg-gradient-to-r from-purple-50 to-amber-50 rounded-xl p-6 border border-purple-100">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Premium Member Benefits</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Priority Support</p>
              <p className="text-sm text-gray-500">Get fast responses from our team</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Video Consultations</p>
              <p className="text-sm text-gray-500">1-on-1 sessions with experts</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Exclusive Products</p>
              <p className="text-sm text-gray-500">Access premium-only jewelry</p>
            </div>
          </div>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Member</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Plan</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Start Date</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Expiry Date</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Status</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                          {member.profiles?.name?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{member.profiles?.name || 'Unknown'}</p>
                          <p className="text-sm text-gray-500">{member.profiles?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 capitalize">
                        {member.plan_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {formatDate(member.start_date)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {formatDate(member.expiry_date)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isExpired(member.expiry_date) ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <XCircle className="w-4 h-4" />
                          Expired
                        </span>
                      ) : isExpiringSoon(member.expiry_date) ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <Clock className="w-4 h-4" />
                          Expiring Soon
                        </span>
                      ) : member.is_active ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="w-4 h-4" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          <XCircle className="w-4 h-4" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateMembership(member.id, { is_active: !member.is_active })}
                          className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                            member.is_active 
                              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {member.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <Crown className="w-12 h-12 text-gray-300 mb-3" />
                      <p>No premium members found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
