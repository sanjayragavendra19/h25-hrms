import React, { useState, useEffect } from 'react';
import api from '../services/api';

const TimerClockIn = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await api.get('/attendance/status');
      setStatus(response.data);
    } catch (error) {
      console.error('Error fetching status:', error);
    }
  };

  const handleClock = async (action) => {
    setLoading(true);
    try {
      await api.post('/attendance/clock', { action });
      await fetchStatus();
      alert(`Successfully clocked ${action}`);
    } catch (error) {
      alert(error.response?.data?.error || `Failed to clock ${action}`);
    } finally {
      setLoading(false);
    }
  };

  if (!status) return <div>Loading...</div>;

  return (
    <div className="text-center">
      <div className="mb-4">
        <div className="text-sm text-gray-600">Status</div>
        <div className={`text-lg font-semibold ${status.isClockedIn ? 'text-green-600' : 'text-gray-600'}`}>
          {status.isClockedIn ? 'Clocked In' : 'Clocked Out'}
        </div>
      </div>

      <div className="space-x-2">
        <button
          onClick={() => handleClock('in')}
          disabled={loading || status.isClockedIn}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
        >
          Clock In
        </button>
        <button
          onClick={() => handleClock('out')}
          disabled={loading || !status.isClockedIn}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
        >
          Clock Out
        </button>
      </div>
    </div>
  );
};

export default TimerClockIn;