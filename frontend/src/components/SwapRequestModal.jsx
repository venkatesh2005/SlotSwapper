import React, { useState } from 'react';
import { swapAPI } from '../services/api';
import { format } from 'date-fns';

const SwapRequestModal = ({ targetSlot, mySlots, onClose, onSuccess }) => {
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedSlotId) {
      setError('Please select one of your slots to offer');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await swapAPI.createSwapRequest({
        mySlotId: parseInt(selectedSlotId),
        theirSlotId: targetSlot.id,
      });
      
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create swap request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Request Swap</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition p-1"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg bg-red-50 border-l-4 border-red-500">
              <p className="text-xs sm:text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Target Slot Info */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 sm:p-5 mb-4 sm:mb-6">
            <p className="text-xs font-semibold text-purple-900 mb-2 uppercase tracking-wide">
              You Want This Slot
            </p>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 sm:mb-3">{targetSlot.title}</h3>
            <div className="text-xs sm:text-sm text-gray-600 space-y-1.5">
              <div className="flex items-center">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="truncate">{targetSlot.owner_name}</span>
              </div>
              <div className="flex items-center">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {format(new Date(targetSlot.start_time), 'PPP')}
              </div>
              <div className="flex items-center">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {format(new Date(targetSlot.start_time), 'p')} -{' '}
                {format(new Date(targetSlot.end_time), 'p')}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4 sm:mb-6">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2 sm:mb-3">
                Select your slot to offer in exchange:
              </label>
              
              {mySlots.length === 0 ? (
                <p className="text-xs sm:text-sm text-gray-500 p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200">
                  You don't have any swappable slots. Please mark one of your events as swappable first.
                </p>
              ) : (
                <div className="space-y-2 sm:space-y-3 max-h-64 overflow-y-auto">
                  {mySlots.map((slot) => (
                    <label
                      key={slot.id}
                      className={`block p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedSlotId === slot.id.toString()
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start">
                        <input
                          type="radio"
                          name="mySlot"
                          value={slot.id}
                          checked={selectedSlotId === slot.id.toString()}
                          onChange={(e) => setSelectedSlotId(e.target.value)}
                          className="mt-0.5 sm:mt-1 mr-2 sm:mr-3 w-4 h-4 text-blue-600 focus:ring-blue-500 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base truncate">{slot.title}</h4>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {format(new Date(slot.start_time), 'PPP')}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {format(new Date(slot.start_time), 'p')} -{' '}
                            {format(new Date(slot.end_time), 'p')}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || mySlots.length === 0}
                className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SwapRequestModal;
