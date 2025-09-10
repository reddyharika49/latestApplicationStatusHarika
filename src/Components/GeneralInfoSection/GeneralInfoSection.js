import React, { useState, useEffect } from "react";
import { FieldArray, useFormikContext } from "formik";
import Inputbox from "../../Widgets/Inputbox/Input_box";
import Dropdown from "../../Widgets/Dropdown/Dropdown";
import { Button as MuiButton } from "@mui/material";
import Button from "../../Widgets/Button/Button";
import { ReactComponent as Add } from "../../Asserts/ApplicationStatus/si_add-fill.svg";
import { ReactComponent as TrendingUpIcon } from "../../Asserts/ApplicationStatus/Trending up.svg";
import CashIcon from "../../Asserts/ApplicationStatus/Cash (1).svg";
import DDIcon from "../../Asserts/ApplicationStatus/DD (1).svg";
import Asterisk from "../../Asserts/ApplicationStatus/Asterisk";
import { ReactComponent as UploadIcon } from "../../Asserts/ApplicationStatus/Upload.svg";
import SkipIcon from "../../Asserts/ApplicationStatus/SkipIcon.svg";
import * as Yup from "yup";
import apiService from "../../Bakend/SaleFormapis";
import styles from "./GeneralInfoSection.module.css";

const siblingValidationSchema = Yup.array().of(
  Yup.object().shape({
    fullName: Yup.string()
      .required("Full Name is required")
      .matches(/^[a-zA-Z\s]*$/, "Full Name can only contain letters and spaces"),
    relationType: Yup.string().required("Relation Type is required"),
    class: Yup.string().required("Class is required"),
    schoolName: Yup.string().required("School Name is required"),
    gender: Yup.string().required("Gender is required"),
  })
).nullable();

// Commented out validation schema as requested
const validationSchema = Yup.object().shape({
  // // Updated field names based on flatfields
  // category: Yup.string().required("Category is required"),
  // htNo: Yup.string().matches(/^\d+$/, "HT No must be numeric"),
  // aadhar: Yup.string()
  //   .required("Aadhaar Card No is required")
  //   .matches(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  // admissionType: Yup.string().required("Admission Type is required"), // Changed from appType
  // surname: Yup.string().required("Surname is required"),
  // firstName: Yup.string().required("First Name is required"), // Changed from studentName
  // fatherName: Yup.string().required("Father Name is required"),
  // fatherPhoneNumber: Yup.string()
  //   .required("Phone Number is required")
  //   .matches(/^\d{10}$/, "Phone Number must be exactly 10 digits"),
  // motherPhoneNumber: Yup.string()
  //   .required("Phone Number is required")
  //   .matches(/^\d{10}$/, "Phone Number must be exactly 10 digits"),
  // dob: Yup.date()
  //   .required("Date of Birth is required")
  //   .nullable()
  //   .max(new Date(), "Date of Birth cannot be in the future")
  //   .test("age-range", "Student must be between 5 and 18 years old", (value) => {
  //     if (!value) return false;
  //     const today = new Date();
  //     const birthDate = new Date(value);
  //     const age = today.getFullYear() - birthDate.getFullYear();
  //     const monthDiff = today.getMonth() - birthDate.getMonth();
  //     const dayDiff = today.getDate() - birthDate.getDate();
  //     const adjustedAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
  //     return adjustedAge >= 5 && adjustedAge <= 18;
  //   }),
  // gender: Yup.string().required("Gender is required"),
  // joinedCampus: Yup.string().required("Joined Campus is required"),
  // joiningClassName: Yup.string().required("Joining Class is required"), // Changed from joinInto
  // orientationName: Yup.string().required("Orientation is required"), // Changed from course
  // orientationBatch: Yup.string().required("Course Batch is required"), // Changed from orientationBatch
  // orientationDates: Yup.date()
  //   .required("Course Dates is required")
  //   .nullable(), // Changed from orientationDates
  // schoolState: Yup.string().required("School State is required"),
  // schoolDistrict: Yup.string().required("School District is required"),
  // schoolType: Yup.string().required("School Type is required"),
  // marks: Yup.string().required("Marks is required"),
  // appFee: Yup.string().matches(/^\d*$/, "Application Fee must be numeric").notRequired(), // Changed label to match flatfields
  // fee: Yup.string().matches(/^\d*$/, "Fee must be numeric").notRequired(),
  // additionalCourseFee: Yup.string().matches(/^\d*$/, "Additional Course Fee must be numeric").notRequired(), // Changed from additionalOrientationFee
  // scoreAppNo: Yup.string().matches(/^\d*$/, "Score App No must be numeric").notRequired(),
  // admissionReferredBy: Yup.string().notRequired(),
  // quota: Yup.string().notRequired(),
  // photo: Yup.mixed()
  //   .notRequired()
  //   .test("fileType", "Only image files are allowed (jpg, jpeg, png)", (value) => {
  //     if (!value) return true;
  //     return ["image/jpeg", "image/jpg", "image/png"].includes(value.type);
  //   })
  //   .test("fileSize", "File size must be less than 2MB", (value) => {
  //     if (!value) return true;
  //     return value.size <= 2 * 1024 * 1024;
  //   }),
  // profilePhoto: Yup.mixed()
  //   .notRequired()
  //   .test("fileType", "Only image files are allowed (jpg, jpeg, png)", (value) => {
  //     if (!value) return true;
  //     return ["image/jpeg", "image/jpg", "image/png"].includes(value.type);
  //   })
  //   .test("fileSize", "Max image size is 300kb", (value) => {
  //     if (!value) return true;
  //     return value.size <= 300 * 1024;
  //   }),
  // annexure: Yup.array()
  //   .of(
  //     Yup.mixed()
  //       .test("fileType", "Only PDF, Excel, and Word files are allowed", (value) => {
  //         if (!value) return true;
  //         return [
  //           "application/pdf",
  //           "application/vnd.ms-excel",
  //           "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //           "application/msword",
  //           "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  //         ].includes(value.type);
  //       })
  //       .test("fileSize", "Each file size must be less than 5MB", (value) => {
  //         if (!value) return true;
  //         return value.size <= 5 * 1024 * 1024;
  //       })
  //   )
  //   .notRequired(),
  // foodprefrence: Yup.string().notRequired(),
  // schoolName: Yup.string().notRequired(),
  siblingInformation: siblingValidationSchema,
});

const GeneralInfoSection = ({
  values,
  errors,
  touched,
  handleChange,
  setFieldValue,
  setFieldTouched,
  activeStep,
  setActiveStep,
  steps,
  handleNext,
  handleBack,
  validateForm,
}) => {
  const { setErrors, setTouched: setFormikTouched } = useFormikContext();
  const [showSiblings, setShowSiblings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dropdownOptions, setDropdownOptions] = useState({
    appTypes: [],
    studentTypes: [],
    genders: [],
    campuses: [],
    cities: [],
    courses: [],
    courseBatches: [],
    states: [],
    districts: [],
    schoolTypes: [],
    quotas: [],
    relationTypes: [],
    classes: [],
    sections: [],
    foodPreferences: ["Veg", "Non Veg", "Other"],
  });
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);

  useEffect(() => {
    const fetchDropdownOptions = async () => {
      setIsLoading(true);
      console.log("🔄 Starting to fetch dropdown options from API...");
      try {
        const [
          appTypes,
          studentTypes,
          genders,
          campuses,
          cities,
          courses,
          courseBatches,
          states,
          schoolTypes,
          quotas,
          relationTypes,
          classes,
          sections,
        ] = await Promise.all([
          apiService.fetchAdmissionTypes().catch((err) => {
            console.error("Admission Types Error:", err);
            return [];
          }),
          apiService.fetchStudentTypes().catch((err) => {
            console.error("Student Types Error:", err);
            return [];
          }),
          apiService.fetchGenders().catch((err) => {
            console.error("Genders Error:", err);
            return [];
          }),
          apiService.fetchCampuses().catch((err) => {
            console.error("Campuses Error:", err);
            return [];
          }),
          apiService.getCities().catch((err) => {
            console.error("Cities Error:", err);
            return [];
          }),
          apiService.fetchCourses().catch((err) => {
            console.error("Courses Error:", err);
            return [];
          }),
          apiService.fetchCourseBatches().catch((err) => {
            console.error("Course Batches Error:", err);
            return [];
          }),
          apiService.fetchStates().catch((err) => {
            console.error("States Error:", err);
            return [];
          }),
          apiService.fetchSchoolTypes().catch((err) => {
            console.error("School Types Error:", err);
            return [];
          }),
          apiService.fetchQuotas().catch((err) => {
            console.error("Quotas Error:", err);
            return [];
          }),
          apiService.fetchRelationTypes().catch((err) => {
            console.error("Relation Types Error:", err);
            return [];
          }),
          apiService.fetchClasses().catch((err) => {
            console.error("Classes Error:", err);
            return [];
          }),
          apiService.getSections().catch((err) => {
            console.error("Sections Error:", err);
            return [];
          }),
        ]);
        const updatedOptions = {
          appTypes: (appTypes || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          studentTypes: (studentTypes || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          genders: (genders || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          campuses: (campuses || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          cities: (cities || []).length > 0
            ? cities.map((item) => ({
                id: item?.id?.toString() || "",
                label: item?.name || item?.label || String(item),
              }))
            : [{ id: "", label: "No cities available" }],
          courses: (courses || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          courseBatches: (courseBatches || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          states: (states || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          districts: [],
          schoolTypes: (schoolTypes || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          quotas: (quotas || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          relationTypes: (relationTypes || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          classes: (classes || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.label || String(item),
          })),
          sections: (sections || []).map((item) => ({
            id: item?.id?.toString() || "",
            label: item?.name || item?.sectionName || item?.label || String(item),
          })),
          foodPreferences: dropdownOptions.foodPreferences,
        };
        console.log("📝 Setting dropdown options:", updatedOptions);
        setDropdownOptions(updatedOptions);
        setIsLoading(false);
      } catch (error) {
        console.error("❌ Error fetching dropdown options:", error);
        console.error("Error details:", {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
          url: error.config?.url,
        });
        alert("Failed to load dropdown options. Please try again later.");
        setIsLoading(false);
      }
    };
    fetchDropdownOptions();
  }, [dropdownOptions.foodPreferences]);

  const flatfields = [
    { label: "First Name", name: "firstName", placeholder: "Enter Name", required: true },
    { label: "Surname", name: "surname", placeholder: "Enter Name", required: true },
    { label: "Profile Photo", name: "profilePhoto", type: "file", accept: "image/jpeg,image/jpg,image/png" },
    { label: "Category", name: "category", type: "radio", options: ["SSC", "Other"], required: true },
    { label: "HT No", name: "htNo", placeholder: "Enter HT No" },
    { label: "Aadhar Card No", name: "aadhar", placeholder: "Enter Aaadhar Number", required: true },
    { label: "Aapar Number", name: "aapar", placeholder: "Enter Apaar Number" },
    { label: "Religion", name: "religion", type: "select", options: ["Hindu", "Muslim", "Christian"] },
    { label: "Caste", name: "caste", type: "select", options: ["OC", "Sc", "ST", "BC"] },
    { label: "Admission Type", name: "admissionType", type: "select", options: dropdownOptions.appTypes, required: true },
    { label: "Application Fee", name: "applicationFee", placeholder: "Enter Application Fee amount" },
    { label: "Application Sale Date", name: "applicationSaleDate", type: "date" },
    { label: "Father Information", name: "fatherInformation", type: "custom" },
    { label: "Father Name", name: "fatherName", placeholder: "Enter Father Name", required: true },
    { label: "Occupation", name: "fatherOccupation", placeholder: "Enter Occupation" },
    { label: "Phone Number", name: "fatherPhoneNumber", placeholder: "Enter Phone Number", required: true },
    { label: "Email Id", name: "fatherEmail", placeholder: "Enter Father Mail id" },
    { label: "Mother Information", name: "motherInformation", type: "custom" },
    { label: "Mother Name", name: "motherName", placeholder: "Enter Mother Name", required: true },
    { label: "Occupation", name: "motherOccupation", placeholder: "Enter Occupation" },
    { label: "Phone Number", name: "motherPhoneNumber", placeholder: "Enter Phone Number", required: true },
    { label: "Email Id", name: "motherEmail", placeholder: "Enter Mother Mail id" },
    { label: "Orientation Information", name: "orientationInformation", type: "custom" },
    { label: "Student Type", name: "studentType", type: "select", options: dropdownOptions.studentTypes },
    { label: "Date of Birth", name: "dob", type: "date", required: true },
    { label: "Gender", name: "gender", type: "radio", options: dropdownOptions.genders, required: true },
    { label: "Joined Campus/Branch", name: "joinedCampus", type: "select", options: dropdownOptions.campuses, required: true },
    { label: "Joining Class", name: "joiningClassName", type: "select", options: dropdownOptions.classes, required: true },
    { label: "Orientation Name", name: "orientationName", type: "select", options: dropdownOptions.courses, required: true },
    { label: "Orientation Batch", name: "orientationBatch", type: "select", options: dropdownOptions.courseBatches, required: true },
    { label: "Orientation Dates", name: "orientationDates", type: "date", required: true },
    { label: "Orientation Fee", name: "OrientationFee", placeholder: "Enter Fee Details" },
    { label: "School State", name: "schoolState", type: "select", options: dropdownOptions.states, required: true },
    { label: "School District", name: "schoolDistrict", type: "select", options: dropdownOptions.districts, required: true },
    { label: "School Type", name: "schoolType", type: "select", options: dropdownOptions.schoolTypes, required: true },
    { label: "School Name", name: "schoolName", placeholder: "Enter School Name" },
    { label: "Additional Orientation Fee", name: "additionalOrientationFee", placeholder: "Enter Fee Details" },
    { label: "Score App No", name: "scoreAppNo", placeholder: "Enter Score App No" },
    { label: "Marks", name: "marks", placeholder: "Enter Marks Details", required: true },
    { label: "Admission Referred By", name: "admissionReferredBy", placeholder: "Enter Name" },
    { label: "Quota", name: "quota", type: "select", options: dropdownOptions.quotas },
    { label: "Sibling Information", name: "siblingInformation", type: "custom" },
  ];

  const handleSectionChange = (e) => {
    const { name, value, files } = e.target;
    let finalValue = value;
    const currentField = flatfields.find((f) => f.name === name) || {
      name,
      type: name.includes("siblingInformation") ? "select" : "text",
      options: name.includes("relationType")
        ? dropdownOptions.relationTypes
        : name.includes("class")
        ? dropdownOptions.classes
        : name.includes("gender")
        ? dropdownOptions.genders
        : [],
    };
    if (currentField.type === "file") {
      if (currentField.multiple && name === "annexure") {
        const existingFiles = Array.isArray(values.annexure) ? values.annexure : [];
        const newFiles = files && files.length > 0 ? Array.from(files) : [];
        finalValue = [...existingFiles, ...newFiles];
      } else {
        finalValue = files && files.length > 0 ? files[0] : null;
        if (name === "profilePhoto" && files && files.length > 0) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setProfilePhotoPreview(reader.result);
          };
          reader.readAsDataURL(files[0]);
        } else if (name === "profilePhoto" && !files) {
          setProfilePhotoPreview(null);
        }
      }
    } else if (currentField.type === "select") {
      const options = currentField.options || [];
      const selectedOption = options.find((opt) => opt.label === value);
      finalValue = selectedOption ? selectedOption.id : "";
    } else if (name.includes("gender") && !name.includes("siblingInformation")) {
      const selectedGender = dropdownOptions.genders.find((opt) => opt.label === value);
      finalValue = selectedGender ? selectedGender.id : "";
    } else if (["htNo", "appFee", "fee", "additionalCourseFee", "scoreAppNo", "marks", "aadhar", "fatherPhoneNumber", "motherPhoneNumber"].includes(name)) {
      finalValue = value.replace(/\D/g, "");
      if (name === "aadhar" && finalValue.length > 12) {
        finalValue = finalValue.slice(0, 12);
      } else if (["fatherPhoneNumber", "motherPhoneNumber"].includes(name) && finalValue.length > 10) {
        finalValue = finalValue.slice(0, 10);
      }
    } else if (
      [
        "studentName",
        "schoolName",
        "surname",
        "fatherName",
        "motherName",
        "fatherOccupation",
        "motherOccupation",
        "admissionReferredBy",
        "siblingInformation.fullName",
        "siblingInformation.schoolName",
      ].some((field) => name.includes(field))
    ) {
      finalValue = value.replace(/[^a-zA-Z\s.-]/g, "");
    }
    console.log(`📍 ${name} changed to:`, finalValue);
    setFieldValue(name, finalValue);
    setFieldTouched(name, true);
    if (name === "schoolState") {
      const stateId = finalValue;
      if (stateId) {
        apiService.getDistrictsByState(stateId).then((districts) => {
          console.log("📍 Raw districts response:", districts);
          const mappedDistricts = (districts || []).map((item) => ({ id: item.id.toString(), label: item.name }));
          console.log("📍 Mapped districts:", mappedDistricts);
          setDropdownOptions((prev) => ({
            ...prev,
            districts: mappedDistricts,
          }));
          setFieldValue("schoolDistrict", "");
          setFieldTouched("schoolDistrict", true);
        }).catch((err) => {
          console.error("❌ Failed to fetch districts:", err);
          setDropdownOptions((prev) => ({ ...prev, districts: [] }));
          setFieldValue("schoolDistrict", "");
          setFieldTouched("schoolDistrict", true);
        });
      } else {
        setDropdownOptions((prev) => ({ ...prev, districts: [] }));
        setFieldValue("schoolDistrict", "");
        setFieldTouched("schoolDistrict", true);
      }
    }
    if (["appFee", "fee", "additionalCourseFee"].includes(name)) {
      const fees = {
        appFee: name === "appFee" ? Number(finalValue) : Number(values.appFee || 0),
        fee: name === "fee" ? Number(finalValue) : Number(values.fee || 0),
        additionalCourseFee: name === "additionalCourseFee" ? Number(finalValue) : Number(values.additionalCourseFee || 0),
      };
      const total = fees.appFee + fees.fee + fees.additionalCourseFee;
      setFieldValue("totalFee", total.toString());
      setFieldTouched("totalFee", true);
    }
  };

  const handleRemoveAnnexure = (index) => {
    const updatedFiles = values.annexure.filter((_, i) => i !== index);
    setFieldValue("annexure", updatedFiles);
    setFieldTouched("annexure", true);
  };

  const handleProceed = async () => {
    const errors = await validateForm();
    console.log("Validation errors:", JSON.stringify(errors, null, 2)); // Log detailed errors for debugging
    if (Object.keys(errors).length === 0) {
      console.log("Validation passed, moving to next step");
      try {
        if (!values.proId) {
          setFieldValue("proId", 4003);
        }
      } catch (e) {
        console.error("Failed to set default proId", e);
      }
      handleNext();
    } else {
      console.log("Validation failed, marking fields as touched");
      if (values.siblingInformation?.length > 0 && values.siblingInformation.some(sibling => !sibling.fullName || !sibling.relationType || !sibling.class || !sibling.schoolName || !sibling.gender)) {
        setFieldValue("siblingInformation", []);
        setShowSiblings(false);
      }
      setErrors(errors);
      setFormikTouched(errors);
      alert("Please correct the following errors:\n" + Object.entries(errors)
        .map(([field, error]) => `${field}: ${error}`)
        .join("\n"));
    }
  };

  if (isLoading) {
    return <div>Loading dropdown options...</div>;
  }

  const categoryField = flatfields.find((field) => field.name === "category");
  const siblingField = flatfields.find((field) => field.name === "siblingInformation");
  const fatherInfoField = flatfields.find((field) => field.name === "fatherInformation");
  const motherInfoField = flatfields.find((field) => field.name === "motherInformation");
  const orientationInfoField = flatfields.find((field) => field.name === "orientationInformation");
  const fatherFields = flatfields.filter((field) =>
    ["fatherName", "fatherOccupation", "fatherPhoneNumber", "fatherEmail"].includes(field.name)
  );
  const motherFields = flatfields.filter((field) =>
    ["motherName", "motherOccupation", "motherPhoneNumber", "motherEmail"].includes(field.name)
  );
  const orientationFields = flatfields.filter((field) =>
    [
      "studentType",
      "dob",
      "gender",
      "joinedCampus",
      "joiningClassName",
      "orientationName",
      "orientationBatch",
      "orientationDates",
      "OrientationFee",
      "schoolState",
      "schoolDistrict",
      "schoolType",
      "schoolName",
      "additionalOrientationFee",
      "scoreAppNo",
      "marks",
      "admissionReferredBy",
      "quota",
    ].includes(field.name)
  );
  const nonCategoryFields = flatfields.filter(
    (field) =>
      field.name !== "category" &&
      field.name !== "siblingInformation" &&
      field.name !== "fatherInformation" &&
      field.name !== "motherInformation" &&
      field.name !== "orientationInformation" &&
      !["fatherName", "fatherOccupation", "fatherPhoneNumber", "fatherEmail", "motherName", "motherOccupation", "motherPhoneNumber", "motherEmail"].includes(field.name)
  );
  const beforeAppSaleFields = nonCategoryFields.filter((field) =>
    ["htNo", "aadhar", "aapar", "religion", "caste", "admissionType", "applicationFee", "applicationSaleDate"].includes(field.name)
  );

  const renderFieldRows = (fields) => {
    const jsxRows = [];
    for (let i = 0; i < fields.length; i += 3) {
      const row = fields.slice(i, i + 3);
      jsxRows.push(
        <div key={i} className={styles.General_Info_Section_general_form_row}>
          {row.map((field, index) => {
            const options = field.options || [];
            if (field.type === "select") {
              return (
                <div key={index} className={styles.General_Info_Section_general_form_field}>
                  <Dropdown
                    dropdownname={field.label}
                    name={field.name}
                    results={options.map((opt) => opt.label || opt)}
                    value={options.find((opt) => opt.id === values[field.name])?.label || ""}
                    onChange={handleSectionChange}
                    error={touched[field.name] && errors[field.name]}
                    required={field.required}
                  />
                  {touched[field.name] && errors[field.name] && (
                    <div className={styles.General_Info_Section_general_error}>
                      {errors[field.name]}
                    </div>
                  )}
                </div>
              );
            } else if (field.type === "radio" && field.name === "category") {
              return (
                <div key={index} className={styles.General_Info_Section_general_category_container}>
                  <div className={styles.General_Info_Section_general_field_label_wrapper}>
                    <span className={styles.General_Info_Section_general_field_label}>
                      {field.label}
                      {field.required && <Asterisk style={{ marginLeft: "4px" }} />}
                    </span>
                  </div>
                  <div className={styles.General_Info_Section_general_category_options}>
                    {options.map((option, i) => (
                      <label key={i} className={styles.General_Info_Section_general_category_label_wrapper}>
                        <input
                          type="radio"
                          name={field.name}
                          value={option}
                          checked={values[field.name] === option}
                          onChange={() => {
                            setFieldValue(field.name, option);
                            setFieldTouched(field.name, true);
                          }}
                          className={styles.General_Info_Section_general_category_radio}
                        />
                        <span className={`${styles.General_Info_Section_general_category_label} ${values[field.name] === option ? styles.General_Info_Section_general_category_active : ""}`} onClick={() => {
                          setFieldValue(field.name, option);
                          setFieldTouched(field.name, true);
                        }}>
                          <span className={styles.General_Info_Section_general_category_text_with_icon}>
                            {option === "SSC" && <figure className={styles.General_Info_Section_general_category_icon}><img src={CashIcon} alt="cash-icon" style={{ width: "18px", height: "18px" }} /></figure>}
                            {option === "Other" && <figure className={styles.General_Info_Section_general_category_icon}><img src={DDIcon} alt="dd-icon" style={{ width: "18px", height: "18px" }} /></figure>}
                            {option}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {touched[field.name] && errors[field.name] && (
                    <div className={styles.General_Info_Section_general_error}>
                      {errors[field.name]}
                    </div>
                  )}
                </div>
              );
            } else if (field.type === "radio" && field.name === "gender") {
              return (
                <div key={index} className={styles.General_Info_Section_general_gender_container}>
                  <div className={styles.General_Info_Section_general_field_label_wrapper}>
                    <span className={styles.General_Info_Section_general_field_label}>
                      {field.label}
                      {field.required && <Asterisk style={{ marginLeft: "4px" }} />}
                    </span>
                  </div>
                  <div className={styles.General_Info_Section_general_gender_options}>
                    {options.map((option, i) => (
                      <label key={i} className={styles.General_Info_Section_general_gender_label_wrapper}>
                        <input
                          type="radio"
                          name={field.name}
                          value={option.label}
                          checked={values[field.name] === option.id}
                          onChange={() => {
                            setFieldValue(field.name, option.id);
                            setFieldTouched(field.name, true);
                          }}
                          className={styles.General_Info_Section_general_gender_radio}
                        />
                        <span
                          className={`${styles.General_Info_Section_general_gender_label} ${
                            values[field.name] === option.id ? styles.General_Info_Section_general_gender_active : ""
                          }`}
                          onClick={() => {
                            setFieldValue(field.name, option.id);
                            setFieldTouched(field.name, true);
                          }}
                        >
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  {touched[field.name] && errors[field.name] && (
                    <div className={styles.General_Info_Section_general_error}>
                      {errors[field.name]}
                    </div>
                  )}
                </div>
              );
            } else if (field.type !== "custom") {
              return (
                <div key={index} className={styles.General_Info_Section_general_form_field}>
                  <Inputbox
                    label={field.label}
                    id={field.name}
                    name={field.name}
                    placeholder={field.placeholder}
                    value={field.type === "file" ? undefined : values[field.name] || ""}
                    onChange={handleSectionChange}
                    type={field.type || "text"}
                    error={touched[field.name] && errors[field.name]}
                    required={field.required}
                    disabled={field.disabled || false}
                    accept={field.accept}
                    multiple={field.multiple || false}
                  />
                  {touched[field.name] && errors[field.name] && (
                    <div className={styles.General_Info_Section_general_error}>
                      {errors[field.name]}
                    </div>
                  )}
                  {field.name === "annexure" && Array.isArray(values.annexure) && values.annexure.length > 0 && (
                    <div className={styles.fileList}>
                      <ul>
                        {values.annexure.map((file, i) => (
                          <li key={i} style={{ display: "flex", alignItems: "center", margin: "5px 0" }}>
                            <span>{file.name} ({(file.size / 1024).toFixed(2)} KB)</span>
                            <MuiButton
                              type="button"
                              style={{ marginLeft: "10px", color: "red" }}
                              onClick={() => handleRemoveAnnexure(i)}
                            >
                              Remove
                            </MuiButton>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            }
            return null;
          })}
          {row.length < 3 &&
            Array.from({ length: 3 - row.length }, (_, padIndex) => (
              <div key={`pad-${i}-${padIndex}`} className={styles.General_Info_Section_general_empty_field}></div>
            ))}
        </div>
      );
    }
    return jsxRows;
  };

  return (
    <div className={styles.General_Info_Section_general_form_section}>
      <div className={styles.General_Info_Section_general_section_box}>
        <div className={styles.custom_flex_container}>
          <div className={styles.custom_left_group}>
            <div className={styles.custom_up_section}>
              <div className={styles.General_Info_Section_general_form_row}>
                <div className={styles.General_Info_Section_general_form_field}>
                  <Inputbox
                    label="First Name"
                    id="firstName"
                    name="firstName"
                    placeholder="Enter Name"
                    value={values.firstName || ""}
                    onChange={handleSectionChange}
                    type="text"
                    error={touched.firstName && errors.firstName}
                    required
                  />
                  {touched.firstName && errors.firstName && (
                    <div className={styles.General_Info_Section_general_error}>
                      {errors.firstName}
                    </div>
                  )}
                </div>
                <div className={styles.General_Info_Section_general_form_field}>
                  <Inputbox
                    label="Surname"
                    id="surname"
                    name="surname"
                    placeholder="Enter Name"
                    value={values.surname || ""}
                    onChange={handleSectionChange}
                    type="text"
                    error={touched.surname && errors.surname}
                    required
                  />
                  {touched.surname && errors.surname && (
                    <div className={styles.General_Info_Section_general_error}>
                      {errors.surname}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className={styles.custom_down_section}>
              <div className={styles.General_Info_Section_general_form_row}>
                <div className={styles.General_Info_Section_general_form_field}>
                  {renderFieldRows([categoryField])}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.custom_right_group}>
            <div className={styles.General_Info_Section_general_form_field}>
              <div className={styles.profilePhotoUpload}>
                <label htmlFor="profilePhoto-input" className={styles.profilePhotoLabel}>
                  <div className={styles.uploadCircle}>
                    {profilePhotoPreview ? (
                      <img src={profilePhotoPreview} alt="Profile Preview" className={styles.previewImage} />
                    ) : (
                      <>
                        <figure className={styles.uploadIconFigure}>
                          <UploadIcon className={styles.uploadSvg} />
                        </figure>
                        <span className={styles.uploadText}>Upload image of student</span>
                      </>
                    )}
                  </div>
                </label>
                <input
                  id="profilePhoto-input"
                  name="profilePhoto"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handleSectionChange}
                  style={{ display: 'none' }}
                  required
                />
                {touched.profilePhoto && errors.profilePhoto && (
                  <div className={styles.General_Info_Section_general_error}>
                    {errors.profilePhoto}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className={styles.General_Info_Section_general_form_grid}>
          <FieldArray name="siblingInformation">
            {({ push, remove }) => (
              <>
                {renderFieldRows(beforeAppSaleFields)}
                {fatherInfoField && (
                  <div className={styles.General_Info_Section_general_form_row}>
                    <div className={`${styles.General_Info_Section_general_sibling_container} ${styles.General_Info_Section_general_full_width}`}>
                      <div className={styles.General_Info_Section_general_field_label_wrapper}>
                        <span className={styles.General_Info_Section_general_field_label}>Father Information</span>
                        <div className={styles.General_Info_Section_general_line}></div>
                      </div>
                      <div className={styles.General_Info_Section_general_form_grid}>
                        {fatherFields.map((field, index) => (
                          <div key={index} className={styles.General_Info_Section_general_form_field}>
                            <Inputbox
                              label={field.label}
                              id={field.name}
                              name={field.name}
                              placeholder={field.placeholder}
                              value={values[field.name] || ""}
                              onChange={handleSectionChange}
                              type={field.type || "text"}
                              error={touched[field.name] && errors[field.name]}
                              required={field.required}
                            />
                            {touched[field.name] && errors[field.name] && (
                              <div className={styles.General_Info_Section_general_error}>
                                {errors[field.name]}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {motherInfoField && (
                  <div className={styles.General_Info_Section_general_form_row}>
                    <div className={`${styles.General_Info_Section_general_sibling_container} ${styles.General_Info_Section_general_full_width}`}>
                      <div className={styles.General_Info_Section_general_field_label_wrapper}>
                        <span className={styles.General_Info_Section_general_field_label}>Mother Information</span>
                        <div className={styles.General_Info_Section_general_line}></div>
                      </div>
                      <div className={styles.General_Info_Section_general_form_grid}>
                        {motherFields.map((field, index) => (
                          <div key={index} className={styles.General_Info_Section_general_form_field}>
                            <Inputbox
                              label={field.label}
                              id={field.name}
                              name={field.name}
                              placeholder={field.placeholder}
                              value={values[field.name] || ""}
                              onChange={handleSectionChange}
                              type={field.type || "text"}
                              error={touched[field.name] && errors[field.name]}
                              required={field.required}
                            />
                            {touched[field.name] && errors[field.name] && (
                              <div className={styles.General_Info_Section_general_error}>
                                {errors[field.name]}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {orientationInfoField && (
                  <div className={styles.General_Info_Section_general_form_row}>
                    <div className={`${styles.General_Info_Section_general_sibling_container} ${styles.General_Info_Section_general_full_width}`}>
                      <div className={styles.General_Info_Section_general_field_label_wrapper}>
                        <span className={styles.General_Info_Section_general_field_label}>Orientation Information</span>
                        <div className={styles.General_Info_Section_general_line}></div>
                      </div>
                      <div className={styles.General_Info_Section_general_form_grid}>
                        {renderFieldRows(orientationFields)}
                      </div>
                    </div>
                  </div>
                )}
                {siblingField && (
                  <div className={styles.General_Info_Section_general_form_row}>
                    <div className={`${styles.General_Info_Section_general_sibling_container} ${styles.General_Info_Section_general_full_width}`}>
                      {showSiblings && (
                        <div className={styles.siblingContainer}>
                          <div className={styles.General_Info_Section_general_field_label_wrapper}>
                            <span className={styles.General_Info_Section_general_field_label}>Sibling Information</span>
                            <div className={styles.General_Info_Section_general_line}></div>
                          </div>
                          <div>
                            {values.siblingInformation && values.siblingInformation.length > 0 ? (
                              values.siblingInformation.map((sibling, i) => (
                                <div key={i} className={styles.siblingBox}>
                                  <div className={styles.siblingHeader}>
                                    <span className={styles.siblingTag}>Sibling {i + 1}</span>
                                    <div className={styles.actionBtns}>
                                      <MuiButton
                                        type="button"
                                        className={styles.clearBtn}
                                        onClick={() =>
                                          setFieldValue(`siblingInformation.${i}`, {
                                            fullName: "",
                                            relationType: "",
                                            class: "",
                                            schoolName: "",
                                            gender: "",
                                          })
                                        }
                                      >
                                        Clear
                                      </MuiButton>
                                      <MuiButton type="button" className={styles.closeBtn} onClick={() => remove(i)}>
                                        ✕
                                      </MuiButton>
                                    </div>
                                  </div>
                                  <div className={styles.siblingFields}>
                                    <Inputbox
                                      label="Full Name"
                                      name={`siblingInformation.${i}.fullName`}
                                      placeholder="Enter Full Name"
                                      value={sibling.fullName}
                                      onChange={handleSectionChange}
                                      error={touched.siblingInformation?.[i]?.fullName && errors.siblingInformation?.[i]?.fullName}
                                      required
                                    />
                                    {touched.siblingInformation?.[i]?.fullName && errors.siblingInformation?.[i]?.fullName && (
                                      <div className={styles.General_Info_Section_general_error}>
                                        {errors.siblingInformation?.[i]?.fullName}
                                      </div>
                                    )}
                                    <Dropdown
                                      dropdownname="Relation Type"
                                      name={`siblingInformation.${i}.relationType`}
                                      results={dropdownOptions.relationTypes.map((opt) => opt.label)}
                                      value={dropdownOptions.relationTypes.find((opt) => opt.id === sibling.relationType)?.label || ""}
                                      onChange={handleSectionChange}
                                      error={touched.siblingInformation?.[i]?.relationType && errors.siblingInformation?.[i]?.relationType}
                                    />
                                    {touched.siblingInformation?.[i]?.relationType && errors.siblingInformation?.[i]?.relationType && (
                                      <div className={styles.General_Info_Section_general_error}>
                                        {errors.siblingInformation?.[i]?.relationType}
                                      </div>
                                    )}
                                    <Dropdown
                                      dropdownname="Select Class"
                                      name={`siblingInformation.${i}.class`}
                                      results={dropdownOptions.classes.map((opt) => opt.label)}
                                      value={dropdownOptions.classes.find((opt) => opt.id === sibling.class)?.label || ""}
                                      onChange={handleSectionChange}
                                      error={touched.siblingInformation?.[i]?.class && errors.siblingInformation?.[i]?.class}
                                    />
                                    {touched.siblingInformation?.[i]?.class && errors.siblingInformation?.[i]?.class && (
                                      <div className={styles.General_Info_Section_general_error}>
                                        {errors.siblingInformation?.[i]?.class}
                                      </div>
                                    )}
                                    <Dropdown
                                      dropdownname="Gender"
                                      name={`siblingInformation.${i}.gender`}
                                      results={dropdownOptions.genders.map((opt) => opt.label)}
                                      value={dropdownOptions.genders.find((opt) => opt.id === sibling.gender)?.label || ""}
                                      onChange={handleSectionChange}
                                      error={touched.siblingInformation?.[i]?.gender && errors.siblingInformation?.[i]?.gender}
                                    />
                                    {touched.siblingInformation?.[i]?.gender && errors.siblingInformation?.[i]?.gender && (
                                      <div className={styles.General_Info_Section_general_error}>
                                        {errors.siblingInformation?.[i]?.gender}
                                      </div>
                                    )}
                                    <div className={styles.siblingFieldRow}>
                                      <Inputbox
                                        label="School Name"
                                        name={`siblingInformation.${i}.schoolName`}
                                        placeholder="Enter School Name"
                                        value={sibling.schoolName}
                                        onChange={handleSectionChange}
                                        error={touched.siblingInformation?.[i]?.schoolName && errors.siblingInformation?.[i]?.schoolName}
                                      />
                                    </div>
                                    {touched.siblingInformation?.[i]?.schoolName && errors.siblingInformation?.[i]?.schoolName && (
                                      <div className={styles.General_Info_Section_general_error}>
                                        {errors.siblingInformation?.[i]?.schoolName}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div></div>
                            )}
                            <div style={{ display: "flex", gap: "15px", justifyContent: "center", marginTop: "20px" }}>
                              <Button
                                type="button"
                                variant="secondary"
                                buttonname="Add Another Sibling"
                                righticon={<Add />}
                                className={styles.addSiblingBtn}
                                onClick={() => {
                                  push({
                                    fullName: "",
                                    relationType: "",
                                    class: "",
                                    schoolName: "",
                                    gender: "",
                                  });
                                  setShowSiblings(true);
                                }}
                              />
                            </div>
                            <div style={{ marginTop: "20px" }}>
                              <Button
                                type="button"
                                variant="secondary"
                                buttonname="Add Annexure"
                                righticon={<Add />}
                                className={styles.addSiblingBtn}
                                onClick={() => {
                                  const input = document.createElement("input");
                                  input.type = "file";
                                  input.accept = "application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                                  input.multiple = true;
                                  input.onchange = (e) => {
                                    const { files } = e.target;
                                    if (files && files.length > 0) {
                                      const existingFiles = Array.isArray(values.annexure) ? values.annexure : [];
                                      const newFiles = Array.from(files);
                                      const finalValue = [...existingFiles, ...newFiles];
                                      setFieldValue("annexure", finalValue);
                                      setFieldTouched("annexure", true);
                                    }
                                  };
                                  input.click();
                                }}
                              />
                              {Array.isArray(values.annexure) && values.annexure.length > 0 && (
                                <div className={styles.fileList} style={{ marginTop: "10px" }}>
                                  <ul>
                                    {values.annexure.map((file, i) => (
                                      <li key={i} style={{ display: "flex", alignItems: "center", margin: "5px 0" }}>
                                        <span>{file.name} ({(file.size / 1024).toFixed(2)} KB)</span>
                                        <MuiButton
                                          type="button"
                                          style={{ marginLeft: "10px", color: "red" }}
                                          onClick={() => handleRemoveAnnexure(i)}
                                        >
                                          Remove
                                        </MuiButton>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                      {!showSiblings && (
                        <div
                          className={styles.General_Info_Section_general_form_row}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr 1fr", // three equal columns
                            gap: "10px",
                          }}
                        >
                          <div className={styles.General_Info_Section_general_form_field}>
                            <Button
                              type="button"
                              variant="secondary"
                              buttonname="Add Sibling"
                              lefticon={<Add />}
                              width={"100%"}
                              className={styles.addSiblingBtn}
                              onClick={() => {
                                push({
                                  fullName: "",
                                  relationType: "",
                                  class: "",
                                  schoolName: "",
                                  gender: "",
                                });
                                setShowSiblings(true);
                              }}
                            />
                          </div>
                          <div className={styles.General_Info_Section_general_form_field}>
                            <Button
                              type="button"
                              variant="secondary"
                              buttonname="Upload Annexure"
                              lefticon={<UploadIcon />}
                              width={"100%"}
                              className={styles.addAnnexures}
                              onClick={() => {
                                const input = document.createElement("input");
                                input.type = "file";
                                input.accept =
                                  "application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                                input.multiple = true;
                                input.onchange = (e) => {
                                  const { files } = e.target;
                                  if (files && files.length > 0) {
                                    const existingFiles = Array.isArray(values.annexure) ? values.annexure : [];
                                    const newFiles = Array.from(files);
                                    const finalValue = [...existingFiles, ...newFiles];
                                    setFieldValue("annexure", finalValue);
                                    setFieldTouched("annexure", true);
                                  }
                                };
                                input.click();
                              }}
                            />
                            {Array.isArray(values.annexure) && values.annexure.length > 0 && (
                              <div className={styles.fileList} style={{ marginTop: "10px" }}>
                                <ul>
                                  {values.annexure.map((file, i) => (
                                    <li key={i} style={{ display: "flex", alignItems: "center", margin: "5px 0" }}>
                                      <span>{file.name} ({(file.size / 1024).toFixed(2)} KB)</span>
                                      <MuiButton
                                        type="button"
                                        style={{ marginLeft: "10px", color: "red" }}
                                        onClick={() => handleRemoveAnnexure(i)}
                                      >
                                        Remove
                                      </MuiButton>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          <div className={styles.General_Info_Section_general_form_field}></div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </FieldArray>
        </div>
        <div className={styles.General_Info_Section_general_form_actions} style={{ justifyContent: "center", marginTop: "20px", flexDirection: "column", gap: "10px", alignItems: "center" }}>
          <Button
            type="button"
            variant="primary"
            onClick={handleProceed}
            buttonname="Proceed to Add Concession"
            righticon={<TrendingUpIcon />}
          />
          <a href="#" className={styles.linkButton}>
            <figure style={{ margin: 0, display: "flex", alignItems: "center" }}>
              <img src={SkipIcon} alt="Skip" style={{ width: 24, height: 24 }} />
            </figure>
            Skip all and proceed to payments
          </a>
        </div>
      </div>
    </div>
  );
};

GeneralInfoSection.validationSchema = validationSchema;
export default GeneralInfoSection;