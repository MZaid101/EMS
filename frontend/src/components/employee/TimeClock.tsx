import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { employeeService } from '../../services/employee';

export const TimeClock: React.FC = () => {
    const [isClockedIn, setIsClockedIn] = useState(false);
    const [clockInTime, setClockInTime] = useState<Date | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Update current time every minute
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const [isLoading, setIsLoading] = useState(false);

    const handleToggleClock = async () => {
        setIsLoading(true);
        try {
            if (isClockedIn) {
                await employeeService.clockOut();
                setIsClockedIn(false);
                setClockInTime(null);
            } else {
                const record = await employeeService.clockIn();
                setIsClockedIn(true);
                // The server returns check_in_time in ISO format
                setClockInTime(new Date(record.check_in_time));
            }
        } catch (error) {
            console.error("Failed to toggle clock", error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const calculateDuration = () => {
        if (!clockInTime) return "0h 0m";

        // Quick and dirty local duration calculator for effect
        const diff = new Date().getTime() - clockInTime.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    return (
        <Card className="flex flex-col h-full items-center justify-center text-center animate-fade-in" style={{ animationDelay: '100ms' }}>
            <h3 className="text-lg font-semibold text-slate-800 mb-1 w-full text-left">Time Clock</h3>
            <p className="text-sm text-slate-500 mb-6 w-full text-left">Current Time: {formatTime(currentTime)}</p>

            <div className={`
        w-40 h-40 rounded-full flex flex-col items-center justify-center mb-6 transition-all duration-500 shadow-2xl relative
        ${isClockedIn ? 'bg-primary-50 border-4 border-primary-500 shadow-primary-500/20' : 'bg-slate-50 border-4 border-slate-200'}
      `}>
                {isClockedIn && (
                    <div className="absolute inset-0 rounded-full border-4 border-primary-400 animate-ping opacity-20"></div>
                )}
                <span className="text-3xl font-bold text-slate-800 tracking-tighter">
                    {isClockedIn ? calculateDuration() : "0h 0m"}
                </span>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1">
                    {isClockedIn ? 'Elapsed' : 'Not Started'}
                </span>
            </div>

            <Button
                variant={isClockedIn ? 'secondary' : 'primary'}
                size="lg"
                isLoading={isLoading}
                className="w-full max-w-[200px]"
                onClick={handleToggleClock}
            >
                {isClockedIn ? 'Clock Out' : 'Clock In'}
            </Button>
        </Card>
    );
};
