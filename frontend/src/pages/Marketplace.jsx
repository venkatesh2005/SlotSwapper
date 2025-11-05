import React, { useState, useEffect } from 'react';
import { swapAPI, eventsAPI } from '../services/api';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import SwapRequestModal from '../components/SwapRequestModal';

const Marketplace = () => {
  const [slots, setSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [slotsResponse, myEventsResponse] = await Promise.all([
        swapAPI.getSwappableSlots(),
        eventsAPI.getAll(),
      ]);
      
      setSlots(slotsResponse.data.slots);
      
      // Filter only swappable events
      const swappable = myEventsResponse.data.events.filter(
        (e) => e.status === 'SWAPPABLE'
      );
      setMySwappableSlots(swappable);
      setError('');
    } catch (err) {
      setError('Failed to load available slots');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRequestSwap = (slot) => {
    if (mySwappableSlots.length === 0) {
      alert('You need to have at least one SWAPPABLE slot to request a swap.');
      return;
    }
    setSelectedSlot(slot);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedSlot(null);
  };

  const handleSwapSuccess = () => {
    fetchData();
    handleModalClose();
  };

  return (
    <Layout>
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Marketplace</h1>
          <p className="text-gray-600 mt-1 text-sm">Browse and request swaps for available time slots</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border-l-4 border-red-500">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {mySwappableSlots.length === 0 && !loading && (
          <div className="mb-6 p-4 rounded-lg bg-yellow-50 border-l-4 border-yellow-500">
            <p className="text-sm text-yellow-800">
              💡 You don't have any swappable slots. Mark one of your events as "Swappable" to request swaps.
            </p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 sm:py-20">
            <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 border-4 border-gray-200 border-t-blue-600"></div>
            <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600">Loading available slots...</p>
          </div>
        ) : slots.length === 0 ? (
          <div className="text-center py-12 sm:py-16 bg-white rounded-2xl border border-gray-200 px-4">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 mb-3 sm:mb-4">
              <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1.5 sm:mb-2">No available slots</h3>
            <p className="text-gray-500 text-xs sm:text-sm">
              There are no swappable slots from other users at the moment
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot) => (
              <div key={slot.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-3 sm:mb-4 gap-2">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 line-clamp-2">{slot.title}</h3>
                  <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-green-100 text-green-700 flex-shrink-0">
                    SWAPPABLE
                  </span>
                </div>
                
                <div className="space-y-2 sm:space-y-2.5 mb-4 sm:mb-5">
                  <div className="flex items-center text-xs sm:text-sm text-gray-600">
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2 sm:mr-2.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="truncate">{slot.owner_name}</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-gray-600">
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2 sm:mr-2.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="truncate">{format(new Date(slot.start_time), 'PPP')}</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-gray-600">
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2 sm:mr-2.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="truncate">{format(new Date(slot.start_time), 'p')} - {format(new Date(slot.end_time), 'p')}</span>
                  </div>
                </div>
                
                <button
                  onClick={() => handleRequestSwap(slot)}
                  disabled={mySwappableSlots.length === 0}
                  className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-medium rounded-lg transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                >
                  Request Swap
                </button>
              </div>
            ))}
          </div>
        )}

        {showModal && selectedSlot && (
          <SwapRequestModal
            targetSlot={selectedSlot}
            mySlots={mySwappableSlots}
            onClose={handleModalClose}
            onSuccess={handleSwapSuccess}
          />
        )}
      </div>
    </Layout>
  );
};

export default Marketplace;
