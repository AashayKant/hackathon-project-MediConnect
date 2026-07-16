'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateAvailability } from '@/server/doctor';
import { Loader2, Plus, Trash2, CalendarCheck2 } from 'lucide-react';

interface AvailabilityData {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
}

interface DoctorAvailabilitySettingsProps {
  initialAvailabilities: AvailabilityData[];
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export default function DoctorAvailabilitySettings({ initialAvailabilities }: DoctorAvailabilitySettingsProps) {
  // Group slots by dayOfWeek
  const getInitialDaysState = () => {
    const state: { [key: number]: { enabled: boolean; slots: { startTime: string; endTime: string }[] } } = {};
    
    // Initialize days
    DAYS_OF_WEEK.forEach((d) => {
      state[d.value] = { enabled: false, slots: [] };
    });

    // Populate from db
    initialAvailabilities.forEach((avail) => {
      state[avail.dayOfWeek].enabled = true;
      state[avail.dayOfWeek].slots.push({
        startTime: avail.startTime,
        endTime: avail.endTime,
      });
    });

    // Ensure active days have at least one slot
    DAYS_OF_WEEK.forEach((d) => {
      if (state[d.value].slots.length === 0) {
        state[d.value].slots.push({ startTime: '09:00', endTime: '12:00' });
      }
    });

    return state;
  };

  const [daysState, setDaysState] = React.useState(getInitialDaysState());
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleDayToggle = (day: number) => {
    setDaysState((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day].enabled,
      },
    }));
  };

  const handleTimeChange = (day: number, slotIndex: number, field: 'startTime' | 'endTime', value: string) => {
    setDaysState((prev) => {
      const updatedSlots = [...prev[day].slots];
      updatedSlots[slotIndex] = {
        ...updatedSlots[slotIndex],
        [field]: value,
      };
      return {
        ...prev,
        [day]: {
          ...prev[day],
          slots: updatedSlots,
        },
      };
    });
  };

  const addSlot = (day: number) => {
    setDaysState((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: [...prev[day].slots, { startTime: '14:00', endTime: '17:00' }],
      },
    }));
  };

  const removeSlot = (day: number, slotIndex: number) => {
    setDaysState((prev) => {
      const updatedSlots = prev[day].slots.filter((_, i) => i !== slotIndex);
      return {
        ...prev,
        [day]: {
          ...prev[day],
          slots: updatedSlots.length > 0 ? updatedSlots : [{ startTime: '09:00', endTime: '12:00' }],
        },
      };
    });
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    // Flatten state to slots payload
    const payloadSlots: { dayOfWeek: number; startTime: string; endTime: string; isBlocked: boolean }[] = [];

    DAYS_OF_WEEK.forEach((d) => {
      const dayData = daysState[d.value];
      if (dayData.enabled) {
        dayData.slots.forEach((slot) => {
          if (slot.startTime && slot.endTime) {
            payloadSlots.push({
              dayOfWeek: d.value,
              startTime: slot.startTime,
              endTime: slot.endTime,
              isBlocked: false,
            });
          }
        });
      }
    });

    const res = await updateAvailability(payloadSlots);
    setLoading(false);
    
    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Weekly consultation schedule updated successfully!' });
    }
  };

  return (
    <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-md">Setup Timetable Hours</CardTitle>
        <CardDescription className="text-xs">
          Toggle workdays and adjust consult slot intervals.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {message && (
          <div
            className={`text-xs p-3 rounded-lg border font-medium ${
              message.type === 'success'
                ? 'bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border-teal-100 dark:border-teal-900/40'
                : 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/40'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="space-y-4">
          {DAYS_OF_WEEK.map((day) => {
            const dayData = daysState[day.value];
            return (
              <div key={day.value} className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4 last:border-0 last:pb-0">
                {/* Checkbox day */}
                <div className="flex items-center gap-2.5 sm:mt-2.5 min-w-[120px]">
                  <input
                    type="checkbox"
                    id={`day-${day.value}`}
                    checked={dayData.enabled}
                    onChange={() => handleDayToggle(day.value)}
                    className="h-4 w-4 rounded-sm border-slate-350 text-primary focus:ring-primary cursor-pointer"
                  />
                  <Label htmlFor={`day-${day.value}`} className="text-sm font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                    {day.label}
                  </Label>
                </div>

                {/* Slots details */}
                {dayData.enabled ? (
                  <div className="flex-1 space-y-2.5">
                    {dayData.slots.map((slot, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Input
                            type="time"
                            value={slot.startTime}
                            onChange={(e) => handleTimeChange(day.value, index, 'startTime', e.target.value)}
                            className="w-24 h-8 text-xs py-1"
                          />
                          <span className="text-[10px] text-muted-foreground font-semibold">to</span>
                          <Input
                            type="time"
                            value={slot.endTime}
                            onChange={(e) => handleTimeChange(day.value, index, 'endTime', e.target.value)}
                            className="w-24 h-8 text-xs py-1"
                          />
                        </div>
                        {dayData.slots.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSlot(day.value, index)}
                            className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addSlot(day.value)}
                      className="h-7 px-2.5 text-[10px] flex items-center gap-1 mt-1 border-slate-200/60 dark:border-slate-800"
                    >
                      <Plus className="h-3 w-3" /> Add Slot Shift
                    </Button>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center h-9 sm:mt-1">
                    <span className="text-xs text-muted-foreground italic">Rest Day</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <Button onClick={handleSave} className="w-full flex items-center justify-center gap-1.5" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving timings...
            </>
          ) : (
            <>
              <CalendarCheck2 className="h-4 w-4" />
              <span>Update Availability Schedule</span>
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
