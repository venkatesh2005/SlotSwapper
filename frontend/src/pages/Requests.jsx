import React, { useState, useEffect } from 'react';
import { swapAPI } from '../services/api';
import { format } from 'date-fns';
import Layout from '../components/Layout';

const Requests = () => {
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const [incomingRes, outgoingRes] = await Promise.all([
        swapAPI.getIncomingRequests(),
        swapAPI.getOutgoingRequests(),
      ]);
      
      setIncomingRequests(incomingRes.data.requests);
      setOutgoingRequests(outgoingRes.data.requests);
      setError('');
    } catch (err) {
      setError('Failed to load swap requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleResponse = async (requestId, accept) => {
    setProcessing(requestId);
    try {
      await swapAPI.respondToRequest(requestId, accept);
      await fetchRequests();
      alert(`Swap request ${accept ? 'accepted' : 'rejected'} successfully!`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to process swap request');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <Layout>
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Swap Requests</h1>
          <p className="text-gray-600 mt-1 text-sm">Manage your incoming and outgoing swap requests</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border-l-4 border-red-500">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-blue-600"></div>
            <p className="mt-4 text-sm text-gray-600">Loading requests...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Incoming Requests */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Incoming Requests
                {incomingRequests.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    ({incomingRequests.length})
                  </span>
                )}
              </h2>
              
              {incomingRequests.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                  <p className="text-gray-500 text-sm">No incoming requests</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {incomingRequests.map((request) => (
                    <div key={request.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
                      <div className="flex flex-col gap-4 sm:gap-6">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                            <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                              PENDING
                            </span>
                            <span className="text-xs sm:text-sm text-gray-600">
                              from <span className="font-medium text-gray-900">{request.requester_name}</span>
                            </span>
                          </div>
                          
                          <div className="grid gap-3 sm:gap-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
                              <p className="text-xs font-semibold text-red-900 mb-1.5 sm:mb-2 uppercase tracking-wide">
                                Your Slot (will give up)
                              </p>
                              <h3 className="font-semibold text-gray-900 mb-1.5 sm:mb-2 text-sm sm:text-base line-clamp-2">
                                {request.my_slot_title}
                              </h3>
                              <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">
                                {format(new Date(request.my_slot_start), 'PPP')}
                              </p>
                              <p className="text-xs sm:text-sm text-gray-600">
                                {format(new Date(request.my_slot_start), 'p')} -{' '}
                                {format(new Date(request.my_slot_end), 'p')}
                              </p>
                            </div>
                            
                            <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                              <p className="text-xs font-semibold text-green-900 mb-1.5 sm:mb-2 uppercase tracking-wide">
                                Their Slot (will receive)
                              </p>
                              <h3 className="font-semibold text-gray-900 mb-1.5 sm:mb-2 text-sm sm:text-base line-clamp-2">
                                {request.requester_slot_title}
                              </h3>
                              <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">
                                {format(new Date(request.requester_slot_start), 'PPP')}
                              </p>
                              <p className="text-xs sm:text-sm text-gray-600">
                                {format(new Date(request.requester_slot_start), 'p')} -{' '}
                                {format(new Date(request.requester_slot_end), 'p')}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2 sm:gap-3">
                          <button
                            onClick={() => handleResponse(request.id, true)}
                            disabled={processing === request.id}
                            className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {processing === request.id ? 'Processing...' : 'Accept'}
                          </button>
                          <button
                            onClick={() => handleResponse(request.id, false)}
                            disabled={processing === request.id}
                            className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm border border-red-300 hover:bg-red-50 text-red-600 font-medium rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Outgoing Requests */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Outgoing Requests
                {outgoingRequests.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    ({outgoingRequests.length})
                  </span>
                )}
              </h2>
              
              {outgoingRequests.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                  <p className="text-gray-500 text-sm">No outgoing requests</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {outgoingRequests.map((request) => (
                    <div key={request.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                        <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                          PENDING
                        </span>
                        <span className="text-xs sm:text-sm text-gray-600">
                          to <span className="font-medium text-gray-900">{request.owner_name}</span>
                        </span>
                      </div>
                      
                      <div className="grid gap-3 sm:gap-4 mb-3 sm:mb-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                          <p className="text-xs font-semibold text-blue-900 mb-1.5 sm:mb-2 uppercase tracking-wide">
                            Your Offer
                          </p>
                          <h3 className="font-semibold text-gray-900 mb-1.5 sm:mb-2 text-sm sm:text-base line-clamp-2">
                            {request.my_slot_title}
                          </h3>
                          <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">
                            {format(new Date(request.my_slot_start), 'PPP')}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {format(new Date(request.my_slot_start), 'p')} -{' '}
                            {format(new Date(request.my_slot_end), 'p')}
                          </p>
                        </div>
                        
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4">
                          <p className="text-xs font-semibold text-purple-900 mb-1.5 sm:mb-2 uppercase tracking-wide">
                            Requesting
                          </p>
                          <h3 className="font-semibold text-gray-900 mb-1.5 sm:mb-2 text-sm sm:text-base line-clamp-2">
                            {request.their_slot_title}
                          </h3>
                          <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">
                            {format(new Date(request.their_slot_start), 'PPP')}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {format(new Date(request.their_slot_start), 'p')} -{' '}
                            {format(new Date(request.their_slot_end), 'p')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center text-xs sm:text-sm text-gray-500">
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="truncate">Waiting for {request.owner_name} to respond...</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Requests;
