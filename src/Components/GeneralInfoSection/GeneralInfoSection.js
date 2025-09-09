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
import * as Yup from "yup";
import apiService from "../../Bakend/SaleFormapis";
import styles from "./GeneralInfoSection.module.css";

// Validation schema for sibling information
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

// Full validation schema for the form
const validationSchema = Yup.object().shape({
  category: Yup.string().required("Category is required"),
  htNo: Yup.string()
    .required("HT No is required")
    .matches(/^\d+$/, "HT No must be numeric"),
  aadhaar: Yup.string()
    .required("Aadhaar Card No is required")
    .matches(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  appType: Yup.string().required("App Type is required"),
  surname: Yup.string().required("Surname is required"),
  studentName: Yup.string().required("Student Name is required"),
  fatherName: Yup.string().required("Father Name is required"),
  phoneNumber: Yup.string()
    .required("Phone Number is required")
    .matches(/^\d{10}$/, "Phone Number must be exactly 10 digits"),
  studentType: Yup.string().required("Student Type is required"),
  dob: Yup.date()
    .required("Date of Birth is required")
    .nullable()
    .max(new Date(), "Date of Birth cannot be in the future")
    .test("age-range", "Student must be between 5 and 18 years old", (value) => {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const dayDiff = today.getDate() - birthDate.getDate();
      const adjustedAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
      return adjustedAge >= 5 && adjustedAge <= 18;
    }),
  gender: Yup.string().required("Gender is required"),
  joinedCampus: Yup.string().required("Joined Campus is required"),
  city: Yup.string().required("City is required"),
  joinInto: Yup.string().required("Join Into is required"),
  course: Yup.string().required("Course is required"),
  courseBatch: Yup.string().required("Course Batch is required"),
  courseDates: Yup.date()
    .required("Course Dates is required")
    .nullable(),
  schoolState: Yup.string().required("School State is required"),
  schoolDistrict: Yup.string().required("School District is required"),
  schoolType: Yup.string().required("School Type is required"),
 
  marks: Yup.string().required("Marks is required"),
  appFee: Yup.string().matches(/^\d*$/, "App Fee must be numeric").notRequired(),
  fee: Yup.string().matches(/^\d*$/, "Fee must be numeric").notRequired(),
  additionalCourseFee: Yup.string().matches(/^\d*$/, "Additional Course Fee must be numeric").notRequired(),
  scoreAppNo: Yup.string().matches(/^\d*$/, "Score App No must be numeric").notRequired(),
  admissionReferredBy: Yup.string().notRequired(),
  quota: Yup.string().notRequired(),
  foodprefrence: Yup.string().notRequired(),
  schoolName: Yup.string().notRequired(),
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
            label: item?.name || item?.sectionName || item?.label || String(item), // ✅ FIX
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
  }, []);

  const flatfields = [
    { label: "Category", name: "category", type: "radio", options: ["SSC", "Other"], required: true },
    { label: "HT No", name: "htNo", placeholder: "Enter HT No", required: true },
    { label: "Aadhaar Card No", name: "aadhaar", placeholder: "Enter 12 digits only", required: true },
    {label:"Application Sale Datte", name:"applicationSaleDate", type:"date"},
    { label: "App Type", name: "appType", type: "select", options: dropdownOptions.appTypes, required: true },
    { label: "App Fee", name: "appFee", placeholder: "Enter Fee Details" },
    { label: "Surname", name: "surname", placeholder: "Enter Surname", required: true },
    { label: "Student Name", name: "studentName", placeholder: "Enter Name", required: true },
    { label: "Father Name", name: "fatherName", placeholder: "Enter Father Name", required: true },
    { label: "Occupation", name: "occupation", placeholder: "Enter Occupation" },
    { label: "Phone Number", name: "phoneNumber", placeholder: "Enter Phone (10 digits only)", required: true },
    { label: "Student Type", name: "studentType", type: "select", options: dropdownOptions.studentTypes, required: true },
    { label: "Date of Birth", name: "dob", type: "date", required: true },
    { label: "Gender", name: "gender", type: "radio", options: dropdownOptions.genders, required: true },
    { label: "Joined Campus", name: "joinedCampus", type: "select", options: dropdownOptions.campuses, required: true },
    { label: "City", name: "city", type: "select", options: dropdownOptions.cities, required: true },
    { label: "Join Into", name: "joinInto", type: "select", options: dropdownOptions.classes, required: true },
    { label: "Course", name: "course", type: "select", options: dropdownOptions.courses, required: true },
    { label: "Course Batch", name: "courseBatch", type: "select", options: dropdownOptions.courseBatches, required: true },
    { label: "Course Dates", name: "courseDates", type: "date", required: true },
    { label: "Fee", name: "fee", placeholder: "Enter Fee Details" },
    { label: "School State", name: "schoolState", type: "select", options: dropdownOptions.states, required: true },
    { label: "School District", name: "schoolDistrict", type: "select", options: dropdownOptions.districts, required: true },
    { label: "School Type", name: "schoolType", type: "select", options: dropdownOptions.schoolTypes, required: true },
    { label: "School Name", name: "schoolName", placeholder: "Enter School Name" },
    { label: "Total Fee", name: "totalFee", placeholder: "Total Fee", disabled: true },
    { label: "Additional Course Fee", name: "additionalCourseFee", placeholder: "Enter Fee Details" },
    { label: "Score App No", name: "scoreAppNo", placeholder: "Enter Score App No" },
    { label: "Marks", name: "marks", placeholder: "Enter Marks Details", required: true },
    { label: "Admission Referred By", name: "admissionReferredBy", placeholder: "Enter Name" },
    { label: "Quota", name: "quota", type: "select", options: dropdownOptions.quotas },
    { label: "Food Preference", name: "foodprefrence", type: "select", options: dropdownOptions.foodPreferences },
    // { label: "Section", name: "section", type: "select", options: dropdownOptions.sections },
    { label: "Sibling Information", name: "siblingInformation", type: "custom" },
  ];

  const categoryField = flatfields.find((field) => field.name === "category");
  const nonCategoryFields = flatfields.filter((field) => field.name !== "category" && field.name !== "siblingInformation");
  const siblingField = flatfields.find((field) => field.name === "siblingInformation");
  const groupedRows = [];
  for (let i = 0; i < nonCategoryFields.length; i += 3) {
    groupedRows.push(nonCategoryFields.slice(i, i + 3));
  }

  const handleSectionChange = (e) => {
    const { name, value } = e.target;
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
  
    if (currentField.type === "select") {
      const options = currentField.options || [];
      const selectedOption = options.find((opt) => opt.label === value);
      finalValue = selectedOption ? selectedOption.id : "";
    } else if (name.includes("gender") && !name.includes("siblingInformation")) {
      const selectedGender = dropdownOptions.genders.find((opt) => opt.label === value);
      finalValue = selectedGender ? selectedGender.id : "";
    } else if (["htNo", "appFee", "fee", "additionalCourseFee", "scoreAppNo", "marks", "aadhaar", "phoneNumber"].includes(name)) {
      finalValue = value.replace(/\D/g/ "");
      if (name === "aadhaar" && finalValue.length > 12) {
        finalValue = finalValue.slice(0, 12);
      } else if (name === "phoneNumber" && finalValue.length > 10) {
        finalValue = finalValue.slice(0, 10);
      }
    } else if (
      [
        "studentName",
        "schoolName",
        "surname",
        "fatherName",
        "occupation",
        "admissionReferredBy",
        "siblingInformation.fullName",
        "siblingInformation.schoolName",
      ].some((field) => name.includes(field))
    ) {
      finalValue = value.replace(/[^a-zA-Z\s\.\-]/g, "");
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
  const handleProceed = async () => {
    const errors = await validateForm();
    console.log("Validation errors:", errors);
    if (Object.keys(errors).length === 0) {
      console.log("Validation passed, moving to next step");
      // Set default proId silently before proceeding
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

  console.log("📍 Current dropdown options:", {
    states: dropdownOptions.states.length,
    districts: dropdownOptions.districts.length,
    cities: dropdownOptions.cities.length,
    classes: dropdownOptions.classes.length,
    sections: dropdownOptions.sections.length,
    selectedState: values.schoolState,
    selectedDistrict: values.schoolDistrict,
    selectedCity: values.city,
    selectedJoinInto: values.joinInto,
    selectedSection: values.section,
  });

  return (
    <div className={styles.General_Info_Section_general_form_section}>
      <div className={styles.General_Info_Section_general_section_box}>
        <div className={styles.General_Info_Section_general_form_grid}>
          {/* Category */}
          <div className={styles.General_Info_Section_general_form_row}>
            {categoryField ? (
              <div className={styles.General_Info_Section_general_category_container}>
                <div className={styles.General_Info_Section_general_field_label_wrapper}>
                  <span className={styles.General_Info_Section_general_field_label}>
                    {categoryField.label}
                    {categoryField.required && <Asterisk style={{ marginLeft: "4px" }} />}
                  </span>
                  <div className={styles.General_Info_Section_general_line}></div>
                </div>
                <div className={styles.General_Info_Section_general_category_options}>
                  {categoryField.options.map((option, i) => (
                    <label key={i} className={styles.General_Info_Section_general_category_label_wrapper}>
                      <input
                        type="radio"
                        name={categoryField.name}
                        value={option}
                        checked={values[categoryField.name] === option}
                        onChange={() => { setFieldValue(categoryField.name, option); setFieldTouched(categoryField.name, true); }}
                        className={styles.General_Info_Section_general_category_radio}
                      />
                      <span className={`${styles.General_Info_Section_general_category_label} ${values[categoryField.name] === option ? styles.General_Info_Section_general_category_active : ""}`} onClick={() => { setFieldValue(categoryField.name, option); setFieldTouched(categoryField.name, true); }}>
                        <span className={styles.General_Info_Section_general_category_text_with_icon}>
                          {option === "SSC" && <figure className={styles.General_Info_Section_general_category_icon}><img src={CashIcon} alt="cash-icon" style={{ width: "18px", height: "18px" }} /></figure>}
                          {option === "Other" && <figure className={styles.General_Info_Section_general_category_icon}><img src={DDIcon} alt="dd-icon" style={{ width: "18px", height: "18px" }} /></figure>}
                          {option}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                {touched[categoryField.name] && errors[categoryField.name] && <div className={styles.General_Info_Section_general_error}>{errors[categoryField.name]}</div>}
              </div>
            ) : (
              <div className={styles.General_Info_Section_general_empty_field}></div>
            )}
            <div className={styles.General_Info_Section_general_empty_field}></div>
            <div className={styles.General_Info_Section_general_empty_field}></div>
          </div>
          {/* Other Fields */}
          <FieldArray name="siblingInformation">
            {({ push, remove }) => (
              <>
                {groupedRows.map((row, rowIndex) => (
                  <div key={rowIndex} className={styles.General_Info_Section_general_form_row}>
                    {row.map((field, index) => {
                      const options = field.options || [];
                      if (field.name === "foodprefrence" && !showSiblings) {
                        return [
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
                          </div>,
                          <div key="add-sibling-btn" className={styles.General_Info_Section_general_form_field}>
                            <Button
                              type="button"
                              variant="secondary"
                              buttonname="Add Sibling"
                              righticon={<Add />}
                              width={"50%"}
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
                          </div>,
                        ];
                      }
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
                      } else {
                        return (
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
                              disabled={field.disabled || false}
                            />
                            {touched[field.name] && errors[field.name] && (
                              <div className={styles.General_Info_Section_general_error}>
                                {errors[field.name]}
                              </div>
                            )}
                          </div>
                        );
                      }
                    })}
                    {row.length < 3 &&
                      Array.from({ length: 3 - row.length }, (_, padIndex) => (
                        <div key={`pad-${rowIndex}-${padIndex}`} className={styles.General_Info_Section_general_empty_field}></div>
                      ))}
                  </div>
                ))}
                {/* Sibling Section */}
                {siblingField && (
                  <div key="sibling" className={styles.General_Info_Section_general_form_row}>
                    <div className={`${styles.General_Info_Section_general_sibling_container} ${styles.General_Info_Section_general_full_width}`}>
                      {showSiblings && (
                        <div className={styles.siblingContainer}>
                          <div className={styles.General_Info_Section_general_field_label_wrapper}>
                            <span className={styles.General_Info_Section_general_field_label}>Sibling Information</span>
                            <div className={styles.General_Info_Section_general_line}></div>
                          </div>
                          <FieldArray name="siblingInformation">
                            {({ remove }) => (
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
                                        />
                                        <Dropdown
                                          dropdownname="Relation Type"
                                          name={`siblingInformation.${i}.relationType`}
                                          results={dropdownOptions.relationTypes.map((opt) => opt.label)}
                                          value={dropdownOptions.relationTypes.find((opt) => opt.id === sibling.relationType)?.label || ""}
                                          onChange={handleSectionChange}
                                          error={touched.siblingInformation?.[i]?.relationType && errors.siblingInformation?.[i]?.relationType}
                                        />
                                        <Dropdown
                                          dropdownname="Select Class"
                                          name={`siblingInformation.${i}.class`}
                                          results={dropdownOptions.classes.map((opt) => opt.label)}
                                          value={dropdownOptions.classes.find((opt) => opt.id === sibling.class)?.label || ""}
                                          onChange={handleSectionChange}
                                          error={touched.siblingInformation?.[i]?.class && errors.siblingInformation?.[i]?.class}
                                        />
                                        <Dropdown
                                          dropdownname="Gender"
                                          name={`siblingInformation.${i}.gender`}
                                          results={dropdownOptions.genders.map((opt) => opt.label)}
                                          value={dropdownOptions.genders.find((opt) => opt.id === sibling.gender)?.label || ""}
                                          onChange={handleSectionChange}
                                          error={touched.siblingInformation?.[i]?.gender && errors.siblingInformation?.[i]?.gender}
                                        />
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
                              </div>
                            )}
                          </FieldArray>
                        </div>
                      )}
                    </div>
                    <div className={styles.General_Info_Section_general_empty_field}></div>
                    <div className={styles.General_Info_Section_general_empty_field}></div>
                  </div>
                )}
              </>
            )}
          </FieldArray>
        </div>
        <div className={styles.General_Info_Section_general_form_actions} style={{ justifyContent: "center", marginTop: "20px" }}>
          <Button
            type="button"
            variant="primary"
            onClick={handleProceed}
            buttonname="Proceed to Add Concession"
            righticon={<TrendingUpIcon />}
          />
        </div>
      </div>
    </div>
  );
};

GeneralInfoSection.validationSchema = validationSchema;

export default GeneralInfoSection;