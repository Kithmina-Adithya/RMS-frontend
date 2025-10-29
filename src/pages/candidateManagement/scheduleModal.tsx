import React, { useState, useEffect } from "react";
import { X, Search, AlertCircle, Loader } from "lucide-react";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface Interviewer {
  id: number;
  name: string;
  email: string;
  department_name: string;
}

interface InterviewProcessDetail {
  interview_process_id: number;
  interview_process_name: string;
  is_process_active: boolean;
}

interface InterviewUserDetails {
  interview_user_id: number;
  interview_user_name: string;
  interview_user_email: string;
  interview_user_comments?: string | null;
  feedback_status?: string;
}

interface InterviewSchedule {
  interview_id: number;
  interview_date: string;
  time_slot: string;
  interview_process_details: InterviewProcessDetail[];
  interview_user: InterviewUserDetails[] | null;
  interviewers?: string[];
  candidate_id?: number;
  application_id?: number;
  interview_status?: string;
  meeting_URL?: string | null;
}

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  candidateEmail: string;
  applicationId: number;
  vacancyId?: string;
  scheduleData?: InterviewSchedule;
  isReschedule?: boolean;
  preSelectedProcessId?: string;
  preSelectedProcessName?: string;
}

const ScheduleModal: React.FC<ScheduleModalProps> = ({
  isOpen,
  onClose,
  candidateName,
  candidateEmail,
  applicationId,
  vacancyId,
  scheduleData,
  isReschedule = false,
  preSelectedProcessId,
  preSelectedProcessName,
}) => {
  const [interviewProcess, setInterviewProcess] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInterviewers, setSelectedInterviewers] = useState<Interviewer[]>([]);
  const [availableInterviewers, setAvailableInterviewers] = useState<Interviewer[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const currentUser = authService.getCurrentUser();

  const [showNotification, setShowNotification] = useState(false);
  const [errorNotification, setErrorNotification] = useState<string | null>(null);

  // Helper function to parse time string to 24h format for input
  const parseTimeToInput = (timeStr: string): string => {
    const time = timeStr.trim();
    const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return "";

    let hour = parseInt(match[1]);
    const minute = match[2];
    const period = match[3].toUpperCase();

    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;

    return `${hour.toString().padStart(2, "0")}:${minute}`;
  };

  // Pre-fill form when modal opens
  useEffect(() => {
    if (isOpen) {
      // Reset form first
      setInterviewProcess("");
      setDate("");
      setStartTime("");
      setEndTime("");
      setSelectedInterviewers([]);
      setSearchTerm("");
      setValidationErrors({});
      setError(null);

      // For Schedule button click (with pre-selected process)
      if (!isReschedule && preSelectedProcessId) {
        console.log("Pre-filling process:", preSelectedProcessId, preSelectedProcessName);
        setInterviewProcess(preSelectedProcessId);
      }

      // For Reschedule (with full schedule data)
      if (isReschedule && scheduleData) {
        console.log("Pre-filling reschedule data:", scheduleData);

        // Set interview process
        if (scheduleData.interview_process_details?.[0]) {
          setInterviewProcess(
            scheduleData.interview_process_details[0].interview_process_id.toString()
          );
        }

        // Set date
        if (scheduleData.interview_date && scheduleData.interview_date !== "N/A") {
          setDate(scheduleData.interview_date);
        }

        // Parse and set times
        if (scheduleData.time_slot && scheduleData.time_slot !== "N/A") {
          const times = scheduleData.time_slot.split(" - ");
          if (times.length === 2) {
            setStartTime(parseTimeToInput(times[0]));
            setEndTime(parseTimeToInput(times[1]));
          }
        }

        // Pre-fill interviewers from interview_user array
        if (scheduleData.interview_user && scheduleData.interview_user.length > 0) {
          const preSelectedInterviewers = scheduleData.interview_user.map(user => ({
            id: user.interview_user_id,
            name: user.interview_user_name,
            email: user.interview_user_email,
            department_name: "N/A"
          }));
          setSelectedInterviewers(preSelectedInterviewers);
        }
      }
    }
  }, [isOpen, isReschedule, scheduleData, preSelectedProcessId]);

  // Fetch interviewers on modal open
  useEffect(() => {
    if (isOpen) {
      fetchInterviewers();
    }
  }, [isOpen]);

  const fetchInterviewers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/users");

      if (response.data?.success && Array.isArray(response.data?.data)) {
        const formatted: Interviewer[] = response.data.data.map((int: any) => ({
          id: int.id,
          name: int.name,
          email: int.email,
          department_name: int.department_name || "N/A",
        }));
        setAvailableInterviewers(formatted);
      } else {
        throw new Error(response.data?.error || "Failed to load interviewers");
      }
    } catch (err: any) {
      console.error("Error fetching interviewers:", err);
      const message =
        err.response?.data?.error ||
        err.error ||
        "Unable to load interviewers. Please try again.";

      setErrorNotification(message);
      setTimeout(() => setErrorNotification(null), 4000);

    } finally {
      setLoading(false);
    }
  };

  const filteredInterviewers = availableInterviewers.filter(
    (interviewer) =>
      (interviewer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interviewer.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
      !selectedInterviewers.find((selected) => selected.id === interviewer.id)
  );

  const handleAddInterviewer = (interviewer: Interviewer) => {
    setSelectedInterviewers([...selectedInterviewers, interviewer]);
    setSearchTerm("");
    setValidationErrors((prev) => ({ ...prev, interviewers: "" }));
  };

  const handleRemoveInterviewer = (id: number) => {
    setSelectedInterviewers(selectedInterviewers.filter((int) => int.id !== id));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!interviewProcess.trim()) {
      errors.interviewProcess = "Interview process is required";
    }
    if (!date.trim()) {
      errors.date = "Date is required";
    } else {
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        errors.date = "Date cannot be in the past";
      }
    }
    if (!startTime.trim()) {
      errors.startTime = "Start time is required";
    }
    if (!endTime.trim()) {
      errors.endTime = "End time is required";
    }
    if (startTime && endTime) {
      const start = parseInt(startTime.replace(":", ""));
      const end = parseInt(endTime.replace(":", ""));
      if (start >= end) {
        errors.time = "End time must be after start time";
      }
    }
    if (selectedInterviewers.length === 0) {
      errors.interviewers = "At least one interviewer must be selected";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setError(null);

      // Format date to ensure consistency (YYYY-MM-DD)
      const formattedDate = new Date(date).toISOString().split('T')[0];
      
      const formattedStart = formatTime(startTime);
      const formattedEnd = formatTime(endTime);
      const timeSlot = `${formattedStart} - ${formattedEnd}`;

      // Find the selected interview process to get interview_id
      const selectedProcess = interviewProcesses.find(
        (p) => p.id === Number(interviewProcess)
      );

      const payload: any = {
        candidate_id: currentUser?.candidate_id || 1,
        application_id: Number(applicationId),
        interview_status: isReschedule ? "Rescheduled" : "Scheduled",
        interview_user: selectedInterviewers.map((int) => ({
          interview_user_id: Number(int.id),
          interview_user_email: int.email,
          interview_user_name: int.name,
        })),
        interview_date: formattedDate,
        time_slot: timeSlot,
        meeting_URL: "https://meet.google.com/abc-defg-hij",
        interview_process_details: [
          {
            interview_process_id: Number(interviewProcess),
            interview_process_name: selectedProcess?.name || "",
            is_process_active: true,
          },
        ],
        performedByUserId: Number(currentUser?.id),
      };

      // Priority 1: Use interview_id from scheduleData if available (for rescheduling)
      if (scheduleData?.interview_id) {
        payload.interview_id = Number(scheduleData.interview_id);
      } 
      // Priority 2: Use interview_id from the selected process (for scheduling pending interviews)
      else if (selectedProcess?.interview_id) {
        payload.interview_id = Number(selectedProcess.interview_id);
      }

      console.log("=== PAYLOAD DEBUG ===");
      console.log("isReschedule:", isReschedule);
      console.log("scheduleData?.interview_id:", scheduleData?.interview_id);
      console.log("selectedProcess?.interview_id:", selectedProcess?.interview_id);
      console.log("Final payload:", JSON.stringify(payload, null, 2));
      console.log("===================");

      const response = await api.put("/interviews/schedule", payload, {
        timeout: 30000 // Increase timeout to 30 seconds
      });

      if (response.data?.message) {
        console.log("Interview scheduled successfully:", response.data);
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
          handleCancel();
          window.location.reload();
        }, 3000);
      } else {
        throw new Error(response.data?.error || "Failed to schedule interview");
      }
    } catch (err: any) {
      console.error("Schedule error:", err);
      console.error("Error response:", err.response?.data);
      console.error("Error status:", err.response?.status);
      console.error("Error code:", err.code);
      
      let message = "Failed to schedule interview. Please try again.";
      
      if (err.code === 'ECONNABORTED') {
        message = "Request timeout - the server is taking too long to respond. Please check your backend logs or try again.";
      } else if (err.response?.data?.error) {
        message = err.response.data.error;
      } else if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.message) {
        message = err.message;
      }
      
      setErrorNotification(message);
      setTimeout(() => setErrorNotification(null), 6000);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper function to format time
  const formatTime = (time: string) => {
    const [hour, minute] = time.split(":");
    const h = parseInt(hour, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${minute} ${ampm}`;
  };

  const handleCancel = () => {
    setInterviewProcess("");
    setDate("");
    setStartTime("");
    setEndTime("");
    setSelectedInterviewers([]);
    setSearchTerm("");
    setValidationErrors({});
    setError(null);
    onClose();
  };

  // Fetch Interview Processes
  useEffect(() => {
    if (isOpen && vacancyId && applicationId) {
      fetchInterviewProcesses();
    }
  }, [isOpen, vacancyId, applicationId]);

  const [interviewProcesses, setInterviewProcesses] = useState<
    { id: number; name: string; selectable_status: boolean; interview_id?: number }[]
  >([]);

  const [loadingProcesses, setLoadingProcesses] = useState(false);

  const fetchInterviewProcesses = async () => {
    try {
      setLoadingProcesses(true);
      const response = await api.post("/candidates/interview-processes", {
        vacancy_id: vacancyId,
        application_id: applicationId,
      });

      console.log("Interview Process API:", response.data);

      if (response.data?.data && Array.isArray(response.data.data)) {
        const processes = response.data.data.map((item: any) => ({
          id: item.interview_process_id,
          name: item.name,
          selectable_status: item.selectable_status,
          // Extract interview_id from interview_details array (first item)
          interview_id: item.interview_details?.[0]?.interview_id || null,
        }));
        setInterviewProcesses(processes);
        
        console.log("Processed interview processes with IDs:", processes);
      } else {
        throw new Error(response.data?.error || "No interview processes found.");
      }
    } catch (err: any) {
      console.error("Error fetching interview processes:", err);
      const message =
        err.response?.data?.error ||
        err.error ||
        "Unable to fetch interview processes. Please try again later.";

      setErrorNotification(message);
      setTimeout(() => setErrorNotification(null), 4000);
      setInterviewProcesses([]);
    } finally {
      setLoadingProcesses(false);
    }
  };

  if (!isOpen) return null;

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Success Notification */}
      {showNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-green-800 font-medium text-sm">
                {isReschedule ? "Interview rescheduled successfully!" : "Interview scheduled successfully!"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11h2v4h-2V7zm0 6h2v2h-2v-2z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">{errorNotification}</p>
            </div>
          </div>
        </div>
      )}

      {/* Animation CSS */}
      <style>{`
        @keyframes slideInOut {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          90% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}</style>

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-blue-100/50"
        onClick={(e) => {
          e.stopPropagation();
          handleCancel();
        }}
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold text-gray-900">
            {isReschedule ? "Reschedule Interview" : "Schedule Interview"}
          </h2>  
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Global Error Message */}
          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Interview Process Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interview Process <span className="text-red-500">*</span>
            </label>
            <select
              value={interviewProcess}
              onChange={(e) => {
                setInterviewProcess(e.target.value);
                setValidationErrors((prev) => ({
                  ...prev,
                  interviewProcess: "",
                }));
              }}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                validationErrors.interviewProcess
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select Interview Process</option>

              {loadingProcesses ? (
                <option disabled>Loading...</option>
              ) : interviewProcesses.length > 0 ? (
                interviewProcesses.map((process) => (
                  <option
                    key={process.id}
                    value={process.id}
                    disabled={!process.selectable_status}
                    className={process.selectable_status ? "" : "text-gray-400"}
                  >
                    {process.name}
                  </option>
                ))
              ) : (
                <option disabled>No processes available</option>
              )}
            </select>

            {validationErrors.interviewProcess && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.interviewProcess}
              </p>
            )}
          </div>

          {/* Date and Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date and Time <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              {/* Date Picker */}
              <div className="relative flex-1">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setValidationErrors((prev) => ({ ...prev, date: "" }));
                  }}
                  min={today}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    validationErrors.date ? "border-red-500" : "border-gray-300"
                  }`}
                />
              </div>

              {/* Start Time */}
              <select
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setValidationErrors((prev) => ({
                    ...prev,
                    startTime: "",
                    time: "",
                  }));
                }}
                className={`px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  validationErrors.startTime
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              >
                <option value="">Start Time</option>
                <option value="09:00">9:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="13:00">1:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="16:00">4:00 PM</option>
              </select>

              <span className="text-gray-500">to</span>

              {/* End Time */}
              <select
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setValidationErrors((prev) => ({
                    ...prev,
                    endTime: "",
                    time: "",
                  }));
                }}
                className={`px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  validationErrors.endTime
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              >
                <option value="">End Time</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="16:00">4:00 PM</option>
                <option value="17:00">5:00 PM</option>
              </select>
            </div>
            {(validationErrors.date ||
              validationErrors.startTime ||
              validationErrors.endTime ||
              validationErrors.time) && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.date ||
                  validationErrors.startTime ||
                  validationErrors.endTime ||
                  validationErrors.time}
              </p>
            )}
          </div>

          {/* Interviewers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Interviewers <span className="text-red-500">*</span>
            </label>

            {loading ? (
              <div className="flex items-center gap-2 text-gray-600 py-4">
                <Loader className="w-4 h-4 animate-spin" />
                <span className="text-sm">Loading interviewers...</span>
              </div>
            ) : (
              <>
                {/* Search Field */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search by Name or Email"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Search Results Dropdown */}
                {searchTerm && filteredInterviewers.length > 0 && (
                  <div className="mt-2 border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto bg-white">
                    {filteredInterviewers.map((interviewer) => (
                      <button
                        key={interviewer.id}
                        onClick={() => handleAddInterviewer(interviewer)}
                        className="w-full px-4 py-3 text-left hover:bg-blue-50 border border-gray-100 last:border-b-0 transition-colors"
                      >
                        <div className="text-sm font-medium text-gray-900">
                          {interviewer.name}
                        </div>
                        <div className="text-xs text-gray-600">
                          {interviewer.email} - {interviewer.department_name}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Selected Interviewers */}
                {selectedInterviewers.length > 0 && (
                  <div className="mt-3">
                    <div className="text-sm text-gray-600 mb-2">
                      Selected Interviewers:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedInterviewers.map((interviewer) => (
                        <div
                          key={interviewer.id}
                          className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm border border-blue-200"
                        >
                          <span>{interviewer.name}</span>
                          <button
                            onClick={() =>
                              handleRemoveInterviewer(interviewer.id)
                            }
                            className="hover:text-blue-900"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
            {validationErrors.interviewers && (
              <p className="text-xs text-red-600 mt-1">
                {validationErrors.interviewers}
              </p>
            )}
          </div>

          {/* Candidate Info */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-1">
              Candidate:
            </div>
            <div className="text-sm font-semibold text-gray-900">
              {candidateName}
            </div>
            <div className="text-sm text-gray-600">{candidateEmail}</div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 sticky bottom-0">
          <button
            onClick={handleCancel}
            disabled={submitting}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting && <Loader className="w-4 h-4 animate-spin" />}
            {submitting ? (isReschedule ? "Rescheduling..." : "Scheduling...") : (isReschedule ? "Reschedule Interview" : "Schedule Interview")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleModal;