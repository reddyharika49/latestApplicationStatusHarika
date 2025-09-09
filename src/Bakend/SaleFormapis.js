import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/student-admissions-sale'; // Backend URL

// Helper function to handle API errors
const handleApiError = (error) => {
  console.error('API Error:', {
    message: error.message,
    status: error.response?.status,
    data: error.response?.data,
    url: error.config?.url,
  });
  throw error.response?.data || error.message || 'An error occurred';
};

// API calls for dropdowns (aligned with backend endpoints)
export const fetchAdmissionTypes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admission-types`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchStudentTypes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/student-types`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchGenders = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/genders`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const getSections = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/sections`, {
      headers: { "Content-Type": "application/json" },
    });
    // Ensure the response is parsed and handle potential non-array responses
    if (response.data && typeof response.data === 'object') {
      return Array.isArray(response.data) ? response.data : [response.data];
    } else if (response.data) {
      // Attempt to parse if it's a string (e.g., JSON string)
      try {
        const parsedData = JSON.parse(response.data);
        return Array.isArray(parsedData) ? parsedData : [parsedData];
      } catch (parseError) {
        console.error("Failed to parse sections data:", parseError);
        return [];
      }
    }
    return [];
  } catch (error) {
    console.error("Error fetching sections:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });
    throw error;
  }
};

export const fetchCampuses = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/campuses`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchCities = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/cities`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchCourses = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/courses`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchCourseBatches = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/course-batches`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchStates = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/states`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchDistrictsByState = async (stateId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/districts/${stateId}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchSchoolTypes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/school-types`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchQuotas = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/quotas`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchRelationTypes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/relation-types`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchClasses = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/classes`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchCityById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/city/${id}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchOrientationById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/orientation/${id}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchMandalById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/mandal/${id}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchConcessionReasonById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/concession-reason/${id}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchConcessionReasons = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/concession-reasons`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchOrganizationById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/organization/${id}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchMandals = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/mandals`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchDistricts = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/districts`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchBankById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/bank/${id}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// New API call to fetch employees
export const fetchEmployees = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/employees`, {
      headers: { "Content-Type": "application/json" },
    });
    console.log("Employees Response:", response.data);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// API call to submit the form
export const submitAdmissionForm = async (formData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/create`, formData);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};
// New APIs for distribution-based endpoints
export const fetchDistributionStates = async () => {
  try {
    const response = await axios.get("http://localhost:8080/distribution/gets/states");
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchDistrictsByDistributionState = async (stateId) => {
  try {
    const response = await axios.get(`http://localhost:8080/distribution/gets/districts/${stateId}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const fetchCitiesByDistributionDistrict = async (districtId) => {
  try {
    const response = await axios.get(`http://localhost:8080/distribution/gets/cities/${districtId}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};




// Default export with all API functions
const apiService = {
  fetchDistributionStates,
  fetchDistrictsByDistributionState,
  fetchCitiesByDistributionDistrict,
  fetchAdmissionTypes,
  fetchStudentTypes,
  fetchGenders,
  getSections, // Added new sections API
  fetchCampuses,
  fetchCities,
  fetchCourses,
  fetchCourseBatches,
  fetchStates,
  fetchDistrictsByState,
  fetchSchoolTypes,
  fetchQuotas,
  fetchRelationTypes,
  fetchClasses,
  fetchCityById,
  fetchOrientationById,
  fetchMandalById,
  fetchConcessionReasonById,
  fetchConcessionReasons,
  fetchOrganizationById,
  fetchBankById,
  fetchMandals,
  fetchDistricts,
  fetchEmployees,
  submitAdmissionForm,
  // Aliases for backward compatibility
  getAdmissionTypes: fetchAdmissionTypes,
  getStudentTypes: fetchStudentTypes,
  getGenders: fetchGenders,
  getSections: getSections, // Added alias for sections
  getCampuses: fetchCampuses,
  getCities: fetchCities,
  getCourses: fetchCourses,
  getCourseBatches: fetchCourseBatches,
  getStates: fetchStates,
  getDistrictsByState: fetchDistrictsByState,
  getSchoolTypes: fetchSchoolTypes,
  getQuotas: fetchQuotas,
  getRelationTypes: fetchRelationTypes,
  getClasses: fetchClasses,
  getCityById: fetchCityById,
  getOrientationById: fetchOrientationById,
  getMandalById: fetchMandalById,
  getConcessionReasonById: fetchConcessionReasonById,
  getConcessionReasons: fetchConcessionReasons,
  getOrganizationById: fetchOrganizationById,
  getBankById: fetchBankById,
  getMandals: fetchMandals,
  getDistricts: fetchDistricts,
  getEmployees: fetchEmployees,
};

export default apiService;