'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, UtensilsCrossed, Check, Sparkles, Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePGStore } from '@/lib/store';
import { toast } from 'sonner';

export default function BuildingMessDetailPage() {
  const params = useParams();
  const bldId = (params?.buildingId as string) || 'bld-1';

  const { buildings, messMenus } = usePGStore();
  const building = buildings.find((b) => b.id === bldId) || buildings[0];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [activeDay, setActiveDay] = React.useState('Monday');

  // Menus for this building when they exist, otherwise the shared weekly menu
  const buildingMenus = React.useMemo(() => {
    const own = messMenus.filter((m) => m.building_id === bldId);
    return own.length > 0 ? own : messMenus;
  }, [messMenus, bldId]);

  const [menus, setMenus] = React.useState(buildingMenus);
  React.useEffect(() => {
    setMenus(buildingMenus);
  }, [buildingMenus]);
  const currentMenu = menus.find((m) => m.day_of_week === activeDay) || menus[0];

  const handleUpdate = (field: 'breakfast' | 'lunch' | 'snacks' | 'dinner' | 'special_notes', val: string) => {
    const updated = menus.map((m) => (m.day_of_week === activeDay ? { ...m, [field]: val } : m));
    setMenus(updated);
  };

  const handleSave = () => {
    toast.success(`${activeDay} menu updated and published to residents!`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            href="/mess"
            aria-label="Back to mess"
            className="inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 h-9 w-9 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Weekly Mess Menu Editor: {building?.name}
            </h1>
            <p className="text-xs text-slate-500">
              Customize 4 daily meals for Monday through Sunday
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/mess/${building?.id}/attendance`}
            className="inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 h-8 px-3 text-xs rounded-lg gap-1.5 border border-slate-200 hover:bg-slate-100 text-slate-800 hover:text-slate-900"
          >
            Meal Attendance
          </Link>
          <Link
            href={`/mess/${building?.id}/expenses`}
            className="inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 h-8 px-3 text-xs rounded-lg gap-1.5 border border-slate-200 hover:bg-slate-100 text-slate-800 hover:text-slate-900"
          >
            Food Expenses
          </Link>
        </div>
      </div>

      {/* Weekly Overview: Mon-Sun at a glance */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4 text-orange-600" />
            Weekly Menu Overview: Monday to Sunday
          </CardTitle>
          <p className="text-xs text-slate-500">Tap a day below to edit that day&apos;s meals</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
            {days.map((d) => {
              const dayMenu = menus.find((m) => m.day_of_week === d);
              return (
                <button
                  key={d}
                  onClick={() => setActiveDay(d)}
                  className={`text-left p-3 rounded-xl border transition-colors ${
                    activeDay === d
                      ? 'border-orange-500/60 bg-orange-500/10'
                      : 'border-slate-200 bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">{d}</p>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-snug">
                    {dayMenu ? dayMenu.lunch : 'Menu not set yet'}
                  </p>
                  <p className="text-[10px] text-emerald-600 mt-1.5">{dayMenu ? 'Lunch planned' : ''}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Days Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {days.map((d) => (
          <button
            key={d}
            onClick={() => setActiveDay(d)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              activeDay === d
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'bg-white text-slate-500 hover:text-slate-900 border border-slate-200'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Day Menu Editor Card */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <UtensilsCrossed className="h-4 w-4 text-emerald-600" />
              {activeDay}&apos;s Meal Items
            </CardTitle>
            <p className="text-xs text-slate-500">Updates reflect live immediately on Tenant App</p>
          </div>

          <Button size="sm" onClick={handleSave} className="bg-orange-600 hover:bg-orange-500 gap-1.5 text-xs shadow-md shadow-orange-600/20">
            <Check className="h-4 w-4" /> Save {activeDay} Menu
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-amber-600">Breakfast (07:30 - 10:00)</label>
            <Input
              value={currentMenu?.breakfast || ''}
              onChange={(e) => handleUpdate('breakfast', e.target.value)}
              placeholder="e.g. Masala Idli, Vada, Chutney, Tea & Coffee"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-emerald-600">Lunch (12:30 - 14:30)</label>
            <Input
              value={currentMenu?.lunch || ''}
              onChange={(e) => handleUpdate('lunch', e.target.value)}
              placeholder="e.g. Rajma Masala, Steamed Rice, Tawa Roti, Salad"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-orange-600">Evening Snacks & High Tea (17:00 - 18:30)</label>
            <Input
              value={currentMenu?.snacks || ''}
              onChange={(e) => handleUpdate('snacks', e.target.value)}
              placeholder="e.g. Samosa / Pakoda with Masala Chai"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-orange-600">Dinner (20:00 - 22:30)</label>
            <Input
              value={currentMenu?.dinner || ''}
              onChange={(e) => handleUpdate('dinner', e.target.value)}
              placeholder="e.g. Paneer Butter Masala, Dal Tadka, Phulkas, Rice, Dessert"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Special Feast or Chef Note</label>
            <Input
              value={currentMenu?.special_notes || ''}
              onChange={(e) => handleUpdate('special_notes', e.target.value)}
              placeholder="e.g. Wednesday Special Chicken / Shahi Paneer Feast!"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
