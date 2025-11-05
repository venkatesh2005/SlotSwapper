import React from 'react';
import { format } from 'date-fns';

const EventCard = ({ event, onEdit, onDelete, onStatusChange }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'BUSY':
        return 'bg-gray-100 text-gray-700';
      case 'SWAPPABLE':
        return 'bg-green-100 text-green-700';
      case 'SWAP_PENDING':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const canChangeStatus = event.status !== 'SWAP_PENDING';

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 hover:shadow-md transition-all">
      <div className="flex justify-between items-start mb-3 sm:mb-4 gap-2">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 pr-2 line-clamp-2">{event.title}</h3>
        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 ${getStatusColor(event.status)}`}>
          {event.status.replace('_', ' ')}
        </span>
      </div>
      
      <div className="space-y-2 sm:space-y-2.5 mb-4 sm:mb-5">
        <div className="flex items-center text-xs sm:text-sm text-gray-600">
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2 sm:mr-2.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="truncate">{format(new Date(event.start_time), 'PPP')}</span>
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-600">
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2 sm:mr-2.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {format(new Date(event.start_time), 'p')} - {format(new Date(event.end_time), 'p')}
        </div>
      </div>
      
      <div className="border-t border-gray-100 pt-3 sm:pt-4 space-y-2 sm:space-y-2.5">
        {canChangeStatus && (
          <div className="flex gap-2">
            {event.status === 'BUSY' && (
              <button
                onClick={() => onStatusChange(event.id, 'SWAPPABLE')}
                className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-green-50 hover:bg-green-100 text-green-700 font-medium rounded-lg transition"
              >
                Make Swappable
              </button>
            )}
            {event.status === 'SWAPPABLE' && (
              <button
                onClick={() => onStatusChange(event.id, 'BUSY')}
                className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium rounded-lg transition"
              >
                Mark as Busy
              </button>
            )}
          </div>
        )}
        
        {event.status === 'SWAP_PENDING' && (
          <div className="px-3 py-2 sm:py-2.5 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs font-medium text-yellow-800">⏳ Pending swap request</p>
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(event)}
            disabled={event.status === 'SWAP_PENDING'}
            className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(event.id)}
            disabled={event.status === 'SWAP_PENDING'}
            className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm border border-red-300 hover:bg-red-50 text-red-600 font-medium rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
