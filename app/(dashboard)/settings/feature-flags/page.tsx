'use client';

import * as React from 'react';
import Link from 'next/link';
import { ShieldCheck, ToggleLeft, Check, Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePGStore } from '@/lib/store';
import { PropertyFeatures } from '@/types/database';
import { toast } from 'sonner';

export default function FeatureFlagsPage() {
  const { properties, featureFlags, updateFeatureFlag } = usePGStore();
  const [selectedPropId, setSelectedPropId] = React.useState(properties[0]?.id || 'prop-1');

  const selectedProperty = properties.find((p) => p.id === selectedPropId) || properties[0];
  const features = featureFlags[selectedPropId] || {
    id: `feat-${selectedPropId}`,
    property_id: selectedPropId,
    mess_enabled: true,
    electricity_billing_enabled: true,
    staff_management_enabled: true,
    biometric_sync_enabled: false,
    visitor_qr_enabled: false,
    whatsapp_reminders_enabled: true,
  };

  const handleToggle = (key: keyof PropertyFeatures, val: boolean) => {
    updateFeatureFlag(selectedPropId, key, val);
    toast.success(`Feature "${key.replace(/_/g, ' ')}" updated for ${selectedProperty?.name}`);
  };

  return (
    <div className="max-w-3xl space-y-6 animate-in fade-in duration-300">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Feature Flags per Property</h1>
        <p className="text-xs text-slate-500 mt-1">
          Turn operational modules on or off on a per-branch basis
        </p>
      </div>

      {/* Submenu */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <Link href="/settings" className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900">
          Profile Settings
        </Link>
        <Link href="/settings/feature-flags" className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-600/20 text-orange-600 border border-orange-500/30">
          Feature Flags per Property
        </Link>
        <Link href="/settings/billing" className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900">
          Subscription & Billing
        </Link>
      </div>

      {/* Property Selector */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-slate-600">Select Property Branch:</span>
        <select
          value={selectedPropId}
          onChange={(e) => setSelectedPropId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none"
        >
          {properties.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.city})</option>
          ))}
        </select>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-900">
            Module Toggles for {selectedProperty?.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-900">Mess & Dining Management</p>
              <p className="text-[11px] text-slate-500">Weekly menus, grocery expenses and meal attendance tracking</p>
            </div>
            <input
              type="checkbox"
              checked={features.mess_enabled}
              onChange={(e) => handleToggle('mess_enabled', e.target.checked)}
              className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-900">Electricity Submeter Billing</p>
              <p className="text-[11px] text-slate-500">Record room units and append directly to rent invoice</p>
            </div>
            <input
              type="checkbox"
              checked={features.electricity_billing_enabled}
              onChange={(e) => handleToggle('electricity_billing_enabled', e.target.checked)}
              className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-900">Staff Task Delegation Board</p>
              <p className="text-[11px] text-slate-500">Enable Kanban task workflow for wardens and maintenance team</p>
            </div>
            <input
              type="checkbox"
              checked={features.staff_management_enabled}
              onChange={(e) => handleToggle('staff_management_enabled', e.target.checked)}
              className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-900">Automated WhatsApp Rent Alerts</p>
              <p className="text-[11px] text-slate-500">One-click UPI payment links and PDF receipt delivery via WhatsApp</p>
            </div>
            <input
              type="checkbox"
              checked={features.whatsapp_reminders_enabled}
              onChange={(e) => handleToggle('whatsapp_reminders_enabled', e.target.checked)}
              className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
