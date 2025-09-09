import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Formik, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import Inputbox from "../../Widgets/Inputbox/Input_box";
import Dropdown from "../../Widgets/Dropdown/Dropdown";
import Button from "../../Widgets/Button/Button";
import { ReactComponent as TrendingUpIcon } from "../../Asserts/ApplicationStatus/Trending up.svg";
import Asterisk from "../../Asserts/ApplicationStatus/Asterisk";
import styles from "./Damaged.module.css";
import {
  getProEmployees,
  getZones,
  getDgmEmployees,
  getCampuses,
  getStatuses,
  getApplicationDetails,
  submitApplicationStatus,
} from "../../Bakend/apis";

const Damaged = () => {
  const location = useLocation();
  const [dropdownOptions, setDropdownOptions] = useState({
    zoneName: [],
    campusName: [],
    proName: [],
    dgmName: [],
    status: [],
  });
  const [zoneId, setZoneId] = useState("");
  const [selectedCampusId, setSelectedCampusId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatusId, setSelectedStatusId] = useState(null); // Track the latest statusId

  const reverseStatusMap = {
    damaged: "DAMAGED",
    withpro: "AVAILABLE",
    "not confirmed": "UNSOLD",
    confirmed: "CONFIRMED",
    "with pro": "AVAILABLE",
    with_pro: "AVAILABLE",
    available: "AVAILABLE",
    unsold: "UNSOLD",
    "not sold": "UNSOLD",
    notsold: "UNSOLD",
    "un sold": "UNSOLD",
    approved: "CONFIRMED",
    broken: "DAMAGED",
    "": "UNKNOWN",
  };

  const normalizeApiResponse = (data) => {
    const getFullName = (emp) =>
      emp && emp.first_name && emp.last_name
        ? `${emp.first_name.trim()} ${emp.last_name.trim()}`.trim()
        : emp?.name?.trim() || "";
    return {
      applicationNo: data.applicationNo || data.application_no || "",
      zoneName: (data.zonal_name || data.zone || data.zoneName || getFullName(data.zone_employee) || "").trim(),
      zoneId: data.zoneId || data.zone_id || data.zone_employee?.emp_id || null,
      campusName: (data.cmps_name || data.campus || data.campusName || "").trim(),
      campusId: data.campusId || data.campus_id || null,
      proName: (data.pro || data.proName || data.pro_name || getFullName(data.pro_employee) || "").trim(),
      proId: data.proId || data.pro_id || data.pro_employee?.emp_id || null,
      dgmName: (data.dgm || data.dgmName || data.dgm_name || getFullName(data.dgm_employee) || "").trim(),
      dgmEmpId: data.dgmEmpId || data.dgm_emp_id || data.dgm_employee?.emp_id || null,
      status: data.status || "",
      statusId: data.statusId || data.status_id || null,
      reason: data.reason || "",
    };
  };

  const normalizeString = (str) =>
    str
      ?.trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[^a-z0-9\s]/g, "") || "";

  const findIdByLabel = (options, label, fieldName) => {
    if (!label || !options?.length) {
      console.warn(`No valid label or options for ${fieldName}:`, { label, options });
      return null;
    }
    const normalizedLabel = normalizeString(label);
    const match = options.find((opt) => normalizeString(opt.label) === normalizedLabel);
    if (!match) {
      console.warn(`No exact match for ${fieldName} label: "${label}" (normalized: "${normalizedLabel}") in options:`, options.map((opt) => opt.label));
      return null;
    }
    return match.value || null;
  };

  const initialValuesFromState = normalizeApiResponse(location.state?.initialValues || {});
  const initialStatus = initialValuesFromState.status || "";
  const mappedInitialStatus = reverseStatusMap[initialStatus.toLowerCase()] || "UNKNOWN";

  const initialValues = {
    applicationNo: initialValuesFromState.applicationNo || "",
    zoneName: initialValuesFromState.zoneName || "",
    zoneId: initialValuesFromState.zoneId || "",
    campusName: initialValuesFromState.campusName || "",
    campusId: initialValuesFromState.campusId || "",
    proName: initialValuesFromState.proName || "",
    proId: initialValuesFromState.proId || "",
    dgmName: initialValuesFromState.dgmName || "",
    dgmEmpId: initialValuesFromState.dgmEmpId || "",
    status: mappedInitialStatus,
    statusId: initialValuesFromState.statusId || "",
    reason: initialValuesFromState.reason || "",
  };

  const validationSchema = Yup.object().shape({
    applicationNo: Yup.string().required("Application No is required"),
    zoneName: Yup.string().required("Zone Name is required"),
    campusName: Yup.string().required("Campus Name is required"),
    proName: Yup.string().required("PRO Name is required"),
    dgmName: Yup.string().required("DGM Name is required"),
    status: Yup.string().required("Status is required"),
    reason: Yup.string().when("status", {
      is: "DAMAGED",
      then: (schema) => schema.required("Reason is required when status is Damaged"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  useEffect(() => {
    const fetchInitialDropdownOptions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [zones, campuses, statuses] = await Promise.all([
          getZones(),
          getCampuses(),
          getStatuses(),
        ]);

        console.log("API Responses:", { zones, campuses, statuses });

        if (!zones?.length) console.warn("No zones data received, using empty list");
        if (!campuses?.length) console.warn("No campuses data received, using empty list");
        if (!statuses?.length) console.warn("No statuses data received, using empty list");

        const newDropdownOptions = {
          zoneName: Array.isArray(zones)
            ? zones.map((zone) => ({
                label: zone.zoneName?.trim() || "",
                value: zone.zoneId,
              }))
            : [],
          campusName: Array.isArray(campuses)
            ? campuses.map((campus) => ({
                label: campus.campusName?.trim() || "",
                value: campus.campusId,
              }))
            : [],
          proName: [], // Initially empty, will be populated based on campus
          dgmName: [],
          status: Array.isArray(statuses)
            ? statuses.map((s) => {
                const statusName = reverseStatusMap[(s.status || s.status_type || s.name || "").toLowerCase()] || (s.status || s.status_type || s.name || "").toUpperCase();
                return { label: statusName, value: s.status_id || s.id || null };
              })
            : [],
        };

        Object.keys(newDropdownOptions).forEach((key) => {
          newDropdownOptions[key] = newDropdownOptions[key].filter((opt) => opt.label && opt.value);
        });

        console.log("Mapped Dropdown Options:", newDropdownOptions);
        setDropdownOptions(newDropdownOptions);

        const updatedZoneId = findIdByLabel(newDropdownOptions.zoneName, initialValues.zoneName, "zoneName");
        const updatedCampusId = findIdByLabel(newDropdownOptions.campusName, initialValues.campusName, "campusName");
        const updatedProId = findIdByLabel(newDropdownOptions.proName, initialValues.proName, "proName");
        const updatedStatusId = findIdByLabel(newDropdownOptions.status, initialValues.status, "status");

        initialValues.zoneId = updatedZoneId || initialValues.zoneId;
        initialValues.campusId = updatedCampusId || initialValues.campusId;
        initialValues.proId = updatedProId || initialValues.proId;
        initialValues.statusId = updatedStatusId || initialValues.statusId;
        setZoneId(updatedZoneId || "");
      } catch (error) {
        console.error("Error fetching initial dropdown options:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
        setError("Failed to load dropdown options. Please try again or check the server.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialDropdownOptions();
  }, []);

  useEffect(() => {
    const fetchDgmEmployees = async () => {
      if (!zoneId) {
        console.log("No zoneId selected, clearing DGM dropdown");
        setDropdownOptions((prevOptions) => ({
          ...prevOptions,
          dgmName: [],
        }));
        return;
      }

      try {
        const dgmEmployees = await getDgmEmployees(zoneId);
        console.log("DGM Employees by Zone (raw):", dgmEmployees);

        const newDgmOptions = Array.isArray(dgmEmployees)
          ? dgmEmployees.map((emp) => ({
              label: emp.name.trim(),
              value: emp.empId,
            }))
          : [];

        if (newDgmOptions.length === 0) {
          console.warn(`No valid DGM names received for zoneId ${zoneId}`);
          setError("No DGM employees found for the selected zone. Please try another zone.");
        } else {
          setError(null);
        }

        console.log("Mapped DGM Options:", newDgmOptions);
        setDropdownOptions((prevOptions) => ({
          ...prevOptions,
          dgmName: newDgmOptions,
        }));
      } catch (error) {
        console.error("Error fetching DGM employees:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
        setError("Failed to load DGM employees. Please select a different zone or try again.");
        setDropdownOptions((prevOptions) => ({
          ...prevOptions,
          dgmName: [],
        }));
      }
    };

    fetchDgmEmployees();
  }, [zoneId]);

  useEffect(() => {
    const fetchProEmployees = async () => {
      if (!selectedCampusId) {
        console.log("No campusId selected, clearing PRO dropdown");
        setDropdownOptions((prevOptions) => ({
          ...prevOptions,
          proName: [],
        }));
        return;
      }

      try {
        const proEmployees = await getProEmployees(selectedCampusId);
        console.log("PRO Employees by Campus (raw):", proEmployees);

        const newProOptions = Array.isArray(proEmployees)
          ? proEmployees.map((emp) => ({
              label: emp.name.trim(),
              value: emp.empId,
            }))
          : [];

        if (newProOptions.length === 0) {
          console.warn(`No valid PRO names received for campusId ${selectedCampusId}`);
          setError("No PRO employees found for the selected campus. Please try another campus.");
        } else {
          setError(null);
        }

        console.log("Mapped PRO Options:", newProOptions);
        setDropdownOptions((prevOptions) => ({
          ...prevOptions,
          proName: newProOptions,
        }));
      } catch (error) {
        console.error("Error fetching PRO employees:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
        setError("Failed to load PRO employees. Please select a different campus or try again.");
        setDropdownOptions((prevOptions) => ({
          ...prevOptions,
          proName: [],
        }));
      }
    };

    fetchProEmployees();
  }, [selectedCampusId]);

  const handleApplicationNoChange = async (applicationNo, setFieldValue) => {
    if (applicationNo) {
      try {
        const details = await getApplicationDetails(applicationNo);
        console.log("getApplicationDetails response:", details);
        if (!details) {
          alert("No application found for this Application No.");
          return;
        }

        // Handle array of statuses if returned, otherwise treat as single object
        let normalizedDetails;
        if (Array.isArray(details)) {
          // Assume highest statusId is the latest (proxy without created_date)
          const latestStatus = details
            .map(normalizeApiResponse)
            .reduce((latest, current) => {
              return (latest.statusId || 0) > (current.statusId || 0) ? latest : current;
            }, {});
          normalizedDetails = latestStatus;
        } else {
          normalizedDetails = normalizeApiResponse(details);
        }
        console.log("Normalized Details:", normalizedDetails);

        setFieldValue("zoneName", normalizedDetails.zoneName || "");
        const zoneIdFromDetails = normalizedDetails.zoneId || findIdByLabel(dropdownOptions.zoneName, normalizedDetails.zoneName, "zoneName") || "";
        setFieldValue("zoneId", zoneIdFromDetails);
        setZoneId(zoneIdFromDetails);
        setFieldValue("campusName", normalizedDetails.campusName || "");
        const campusIdFromDetails = normalizedDetails.campusId || findIdByLabel(dropdownOptions.campusName, normalizedDetails.campusName, "campusName") || "";
        setFieldValue("campusId", campusIdFromDetails);
        setSelectedCampusId(campusIdFromDetails);
        setFieldValue("proName", normalizedDetails.proName || "");
        setFieldValue("proId", normalizedDetails.proId || findIdByLabel(dropdownOptions.proName, normalizedDetails.proName, "proName") || "");
        setFieldValue("dgmName", normalizedDetails.dgmName || "");
        setFieldValue("dgmEmpId", normalizedDetails.dgmEmpId || findIdByLabel(dropdownOptions.dgmName, normalizedDetails.dgmName, "dgmName") || "");
        const backendStatus = normalizedDetails.status || "";
        const mappedStatus = reverseStatusMap[backendStatus.toLowerCase()] || "UNKNOWN";
        setFieldValue("status", mappedStatus);
        const statusIdFromDetails = normalizedDetails.statusId || findIdByLabel(dropdownOptions.status, mappedStatus, "status") || null;
        setFieldValue("statusId", statusIdFromDetails);
        setSelectedStatusId(statusIdFromDetails); // Set the latest statusId
        setFieldValue("reason", normalizedDetails.reason || "");
      } catch (error) {
        console.error("Error fetching application details:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
        alert("Error fetching application details. Please try again.");
      }
    } else {
      setFieldValue("zoneId", "");
      setFieldValue("zoneName", "");
      setFieldValue("campusId", "");
      setFieldValue("campusName", "");
      setFieldValue("dgmName", "");
      setFieldValue("dgmEmpId", "");
      setFieldValue("proName", "");
      setFieldValue("proId", "");
      setFieldValue("status", "");
      setFieldValue("statusId", "");
      setSelectedStatusId(null);
      setFieldValue("reason", "");
      setDropdownOptions((prev) => ({ ...prev, dgmName: [], proName: [] }));
      setZoneId("");
      setSelectedCampusId("");
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    const updatedValues = {
      applicationNo: parseInt(values.applicationNo, 10) || 0,
      statusId: selectedStatusId || findIdByLabel(dropdownOptions.status, values.status, "status") || null, // Use selectedStatusId
      reason: values.reason,
      campusId: values.campusId || findIdByLabel(dropdownOptions.campusName, values.campusName, "campusName") || null,
      proId: values.proId || findIdByLabel(dropdownOptions.proName, values.proName, "proName") || null,
      zoneId: values.zoneId || findIdByLabel(dropdownOptions.zoneName, values.zoneName, "zoneName") || null,
      dgmEmpId: values.dgmEmpId || findIdByLabel(dropdownOptions.dgmName, values.dgmName, "dgmName") || null,
    };

    console.log("Submit payload object:", JSON.stringify(updatedValues, null, 2));

    const missingIds = [];
    if (!updatedValues.statusId || isNaN(updatedValues.statusId)) missingIds.push("statusId");
    if (!updatedValues.campusId || isNaN(updatedValues.campusId)) missingIds.push("campusId");
    if (!updatedValues.proId) missingIds.push("proId");
    if (!updatedValues.zoneId || isNaN(updatedValues.zoneId)) missingIds.push("zoneId");
    if (!updatedValues.dgmEmpId) {
      console.warn("dgmEmpId is null; backend may require a valid emp_id (e.g., 4000+)");
      missingIds.push("dgmEmpId");
    }

    if (missingIds.length > 0) {
      console.error("Missing or invalid IDs:", missingIds);
      alert(`Error: The following required IDs are missing or invalid: ${missingIds.join(", ")}. Please check your selections.`);
      setSubmitting(false);
      return;
    }

    try {
      const details = await getApplicationDetails(updatedValues.applicationNo);
      if (!details) {
        throw new Error("Application not found for this Application No.");
      }
      // If array is returned, ensure only the latest was selected earlier
      if (Array.isArray(details) && details.length > 1) {
        console.warn("Multiple statuses detected, using pre-selected latest statusId:", selectedStatusId);
      }
      const response = await submitApplicationStatus(updatedValues);
      alert(`Form submitted successfully with status: ${response.status}`);
      console.log("Response from server:", response);
    } catch (error) {
      console.error("Error submitting form:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      alert("Error submitting form: " + (error.response?.data || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    [
      { name: "applicationNo", label: "Application No", type: "input", required: true },
      { name: "zoneName", label: "Zone Name", type: "select", options: dropdownOptions.zoneName.map((opt) => opt.label), required: true },
      { name: "campusName", label: "Campus Name", type: "select", options: dropdownOptions.campusName.map((opt) => opt.label), required: true },
    ],
    [
      { name: "proName", label: "PRO Name", type: "select", options: dropdownOptions.proName.map((opt) => opt.label), required: true },
      { name: "dgmName", label: "DGM Name", type: "select", options: dropdownOptions.dgmName.map((opt) => opt.label), required: true },
      { name: "status", label: "Select Status of Application", type: "select", options: dropdownOptions.status.map((opt) => opt.label), required: true },
    ],
    [
      { name: "reason", label: "Enter The Reason", type: "textarea", className: styles.Damaged_damaged_Text_Area, required: false },
    ],
  ];

  if (isLoading) return <div>Loading dropdown options...</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  return (
    <div className={styles.Damaged_damaged_Page_Wrapper}>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, handleChange, handleBlur, setFieldValue, errors, touched, submitForm, isSubmitting }) => (
          <Form className={styles.Damaged_damaged_Form_Wrapper}>
            {fields.map((row, rowIndex) => (
              <div key={rowIndex} className={styles.Damaged_damaged_Field_Row}>
                {row.map((field) => (
                  <div key={field.name} className={styles.Damaged_damaged_Field_Column}>
                    {field.type === "input" && (
                      <>
                        <Inputbox
                          label={field.label}
                          id={field.name}
                          name={field.name}
                          placeholder={`Enter ${field.label}`}
                          value={values[field.name] || ""}
                          onChange={(e) => {
                            handleChange(e);
                            if (field.name === "applicationNo") {
                              handleApplicationNoChange(e.target.value, setFieldValue);
                            }
                          }}
                          onBlur={handleBlur}
                          error={touched[field.name] && errors[field.name]}
                          required={field.required}
                        />
                        <ErrorMessage
                          name={field.name}
                          component="div"
                          style={{ color: "red", fontSize: "12px" }}
                        />
                      </>
                    )}

                    {field.type === "select" && (
                      <>
                        <Dropdown
                          dropdownname={field.label}
                          name={field.name}
                          results={field.options}
                          value={values[field.name] || ""}
                          onChange={(e) => {
                            const selectedValue = e.target.value;
                            setFieldValue(field.name, selectedValue);
                            if (field.name === "zoneName") {
                              const id = findIdByLabel(dropdownOptions.zoneName, selectedValue, "zoneName");
                              setFieldValue("zoneId", id || "");
                              setFieldValue("dgmName", "");
                              setFieldValue("dgmEmpId", "");
                              setZoneId(id || "");
                              console.log(`Selected ${field.name}: "${selectedValue}", zoneId:`, id);
                            } else if (field.name === "campusName") {
                              const id = findIdByLabel(dropdownOptions.campusName, selectedValue, "campusName");
                              setFieldValue("campusId", id || "");
                              setSelectedCampusId(id || "");
                              setFieldValue("proName", "");
                              setFieldValue("proId", "");
                              console.log(`Selected ${field.name}: "${selectedValue}", campusId:`, id);
                            } else if (field.name === "proName") {
                              const id = findIdByLabel(dropdownOptions.proName, selectedValue, "proName");
                              setFieldValue("proId", id || "");
                              console.log(`Selected ${field.name}: "${selectedValue}", proId:`, id);
                            } else if (field.name === "dgmName") {
                              const id = findIdByLabel(dropdownOptions.dgmName, selectedValue, "dgmName");
                              setFieldValue("dgmEmpId", id || "");
                              console.log(`Selected ${field.name}: "${selectedValue}", dgmEmpId:`, id);
                            } else if (field.name === "status") {
                              const id = findIdByLabel(dropdownOptions.status, selectedValue, "status");
                              setFieldValue("statusId", id || "");
                              setSelectedStatusId(id || null); // Update selectedStatusId on status change
                              console.log(`Selected ${field.name}: "${selectedValue}", statusId:`, id);
                            }
                          }}
                          onBlur={handleBlur}
                          required={field.required}
                        />
                        <ErrorMessage
                          name={field.name}
                          component="div"
                          style={{ color: "red", fontSize: "12px" }}
                        />
                      </>
                    )}

                    {field.type === "textarea" && (
                      <div className={styles.Damaged_damaged_textarea_container}>
                        <label className={styles.Damaged_damaged_Label}>
                          {field.label}
                          {field.required && values.status === "DAMAGED" && <Asterisk style={{ marginLeft: "4px" }} />}
                        </label>
                        <textarea
                          name={field.name}
                          className={field.className || styles.Damaged_damaged_Input}
                          value={values[field.name] || ""}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={`Enter ${field.label}`}
                          rows={4}
                        />
                        <ErrorMessage
                          name={field.name}
                          component="div"
                          style={{ color: "red", fontSize: "12px" }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}

            <Button
              type="submit"
              onClick={submitForm}
              variant="primary"
              buttonname="Submit"
              righticon={<TrendingUpIcon />}
              className={styles.Damaged_damaged_Submit_Button}
              disabled={isSubmitting}
            />
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Damaged;