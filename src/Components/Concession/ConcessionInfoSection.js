import React, { useState, useEffect } from "react";
import * as Yup from "yup";
import InputBox from "../../Widgets/Inputbox/Input_box";
import Dropdown from "../../Widgets/Dropdown/Dropdown";
import { Button as MUIButton } from "@mui/material";
import Button from "../../Widgets/Button/Button";
import Asterisk from "../../Asserts/ApplicationStatus/Asterisk";
import { ReactComponent as TrendingUpIcon } from "../../Asserts/ApplicationStatus/Trending up.svg";
import { ReactComponent as BackArrow } from "../../Asserts/ApplicationStatus/Backarrow.svg"; // Import as React component
import apiService from "../../Bakend/SaleFormapis";
import styles from "./ConcessionInfoSection.module.css";
import SkipIcon from "../../Asserts/ApplicationStatus/SkipIcon.svg";

// Validation schema for ConcessionInfoSection (base schema without mobileNumber validation)
const baseValidationSchema = Yup.object().shape({
  yearConcession1st: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .notRequired(),
  yearConcession2nd: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .notRequired(),
  yearConcession3rd: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .notRequired(),
  givenBy: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Given By is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  givenById: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Given By ID is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  authorizedBy: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Authorized By is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  authorizedById: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Authorized By ID is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  reason: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Reason is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  additionalConcession: Yup.boolean(),
  concessionAmount: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .when("additionalConcession", {
      is: true,
      then: (schema) => schema.required("Concession Amount is required when additional concession is selected"),
    }),
  concessionWrittenBy: Yup.string().when("additionalConcession", {
    is: true,
    then: (schema) => schema.required("Concession Written By is required when additional concession is selected"),
  }),
  concessionWrittenById: Yup.string().when("additionalConcession", {
    is: true,
    then: (schema) => schema.required("Concession Written By ID is required when additional concession is selected"),
  }),
  additionalReason: Yup.string().when("additionalConcession", {
    is: true,
    then: (schema) => schema.required("Reason is required when additional concession is selected"),
  }),
});

// Custom validation function to handle mobileNumber conditionally
const customValidate = (values, showMobileNumber) => {
  const errors = {};
  if (showMobileNumber) {
    if (!values.mobileNumber) {
      errors.mobileNumber = "Mobile Number is required";
    } else if (!/^\d{10}$/.test(values.mobileNumber)) {
      errors.mobileNumber = "Mobile Number must be exactly 10 digits";
    }
  }
  return errors;
};

const ConcessionInfoSection = ({
  handleNext,
  setCouponDetails,
  onCouponSubmit,
  handleChange,
  setFieldValue,
  setFieldTouched,
  values,
  errors,
  touched,
  validateForm,
}) => {
  const [reasonOptions, setReasonOptions] = useState([]);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMobileNumber, setShowMobileNumber] = useState(false); // New state to control visibility

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [reasons, employees] = await Promise.all([
          apiService.fetchConcessionReasons().catch(() => []),
          apiService.fetchEmployees().catch(() => []),
        ]);
        setReasonOptions(reasons.map((reason) => ({ value: reason.id, label: reason.name })) || []);
        setEmployeeOptions(employees.map((emp) => ({ value: emp.id, label: emp.name })) || []);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load concession reasons or employees. Please try again.");
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const flatfields = [
    { label: "Mobile Number", name: "mobileNumber", placeholder: "Enter Mobile Number", required: true },
    { label: "1st Year Concession", name: "yearConcession1st", placeholder: "Enter 1st Year Concession" },
    { label: "2nd Year Concession", name: "yearConcession2nd", placeholder: "Enter 2nd Year Concession" },
    { label: "3rd Year Concession", name: "yearConcession3rd", placeholder: "Enter 3rd Year Concession" },
    { label: "Given By", name: "givenBy", type: "select", options: employeeOptions, required: true },
    { label: "Description", name: "description", placeholder: "Enter Description" },
    { label: "Authorized By", name: "authorizedBy", type: "select", options: employeeOptions, required: true },
    { label: "Reason", name: "reason", type: "select", options: reasonOptions, required: true },
    { label: "Concession Amount", name: "concessionAmount", placeholder: "Enter Concession amount" },
    { label: "Concession Written By", name: "concessionWrittenBy", type: "select", options: employeeOptions },
    { label: "Reason", name: "additionalReason", placeholder: "Enter Reason" },
  ];

  const handleSectionChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (["yearConcession1st", "yearConcession2nd", "yearConcession3rd", "concessionAmount"].includes(name)) {
      finalValue = value.replace(/\D/g, '');
    } else if (["description", "additionalReason"].includes(name)) {
      finalValue = value.replace(/[^a-zA-Z\s\.\-]/g, '');
    } else if (name === "mobileNumber") {
      finalValue = value.replace(/\D/g, '').slice(0, 10);
    }
    setFieldValue(name, finalValue);
    setFieldTouched(name, true);
  };

  const handleEmployeeChange = (name) => (e) => {
    const selectedLabel = e.target.value;
    const selectedEmployee = employeeOptions.find((opt) => opt.label === selectedLabel);
    setFieldValue(name, selectedLabel || '');
    setFieldValue(`${name}Id`, selectedEmployee ? String(selectedEmployee.value) : '');
    setFieldTouched(name, true);
    setFieldTouched(`${name}Id`, true);
  };

  const handleReasonChange = (e) => {
    const selectedLabel = e.target.value;
    const selectedReason = reasonOptions.find((opt) => opt.label === selectedLabel);
    setFieldValue("reason", selectedLabel || '');
    setFieldValue("concessionReasonId", selectedReason ? String(selectedReason.value) : '');
    setFieldTouched("reason", true);
    setFieldTouched("concessionReasonId", true);
  };

  const handleApplyCoupon = () => {
    // Show mobile number row on click, no alert
    setShowMobileNumber(true);
    setCouponDetails({ mobile: values.mobileNumber || "", code: values.coupon || "" });
    onCouponSubmit();
  };

  const handleSubmit = async () => {
    const errors = await validateForm();
    const touchedFields = Object.keys(errors).reduce((acc, field) => {
      acc[field] = true;
      return acc;
    }, {});
    setFieldTouched(touchedFields);
    if (Object.keys(errors).length === 0) {
      handleNext();
    }
    // Removed alert for validation errors, relying on inline error display
  };

  if (isLoading) {
    return <div>Loading concession reasons and employees...</div>;
  }

  if (error) {
    return <div className={styles.Concession_Info_Section_error}>{error}</div>;
  }

  return (
    <div className={styles.Concession_Info_Section_concessionsContainer}>
      <div className={styles.Concession_Info_Section_applyCoupon}>
        <div>
          <div className={styles.Concession_Info_Section_applyCouponLabel}>
            <span className={styles.Concession_Info_Section_applyCouponLabelName}>Apply Coupon</span>
            <div className={styles.Concession_Info_Section_line}></div>
          </div>
          <div className={styles.Concession_Info_Section_couponSection}>
            <InputBox
              name="coupon"
              placeholder="Enter Coupon"
              className={styles.Concession_Info_Section_couponInput}
              onChange={handleSectionChange}
              value={values.coupon || ""}
            />
            <MUIButton
              variant="contained"
              className={styles.Concession_Info_Section_applyBtn}
              onClick={handleApplyCoupon}
            >
              Apply Coupon
            </MUIButton>
          </div>
        </div>
      </div>
      <div className={styles.Concession_Info_Section_concessionsFields}>
        {showMobileNumber && (
          <>
            <div className={styles.Concession_Info_Section_concessionInput}>
              <InputBox
                label={flatfields[0].label}
                name={flatfields[0].name}
                placeholder={flatfields[0].placeholder}
                value={values[flatfields[0].name] || ""}
                required={flatfields[0].required}
                onChange={handleSectionChange}
              />
              {touched[flatfields[0].name] && errors[flatfields[0].name] && (
                <div className={styles.Concession_Info_Section_concessionError}>{errors[flatfields[0].name]}</div>
              )}
            </div>
            <div className={styles.Concession_Info_Section_emptyField}></div>
            <div className={styles.Concession_Info_Section_emptyField}></div>
          </>
        )}
        {flatfields.slice(1, 8).map((field, index) => (
          <div
            key={index + 1}
            className={styles.Concession_Info_Section_concessionInput}
          >
            {field.type === "select" ? (
              <Dropdown
                dropdownname={field.label}
                name={field.name}
                results={field.options?.map((opt) => opt.label) || []}
                value={values[field.name] || ""}
                onChange={field.name.includes("givenBy") || field.name.includes("authorizedBy")
                  ? handleEmployeeChange(field.name)
                  : field.name === "reason"
                  ? handleReasonChange
                  : handleSectionChange}
                required={field.required}
              />
            ) : (
              <InputBox
                label={field.label}
                name={field.name}
                placeholder={field.placeholder}
                value={values[field.name] || ""}
                required={field.required}
                onChange={handleSectionChange}
              />
            )}
            {touched[field.name] && errors[field.name] && (
              <div className={styles.Concession_Info_Section_concessionError}>{errors[field.name]}</div>
            )}
          </div>
        ))}
        {/* Two empty spaces before additional concession fields */}
        <div className={styles.Concession_Info_Section_emptyField}></div>
        <div className={styles.Concession_Info_Section_emptyField}></div>
        {/* Additional Concession Section with custom checkbox */}
        <div className={styles.Concession_Info_Section_extraConcession}>
          <label className={styles.ConcessionInfoSection_squareCheckbox}>
            <input
              type="checkbox"
              name="additionalConcession"
              checked={values.additionalConcession || false}
              onChange={(e) => setFieldValue("additionalConcession", e.target.checked)}
            />
            <span className={styles.ConcessionInfoSection_checkmark}></span>
            Additional Concession Written on Application
          </label>
          <div className={styles.line}></div>
        </div>
        {values.additionalConcession && (
          <>
            <div className={styles.Concession_Info_Section_concessionInput}>
              <InputBox
                label={flatfields[8].label}
                name={flatfields[8].name}
                placeholder={flatfields[8].placeholder}
                value={values[flatfields[8].name] || ""}
                required={true} // Concession Amount is required when additionalConcession is true
                onChange={handleSectionChange}
              />
              {touched[flatfields[8].name] && errors[flatfields[8].name] && (
                <div className={styles.Concession_Info_Section_concessionError}>{errors[flatfields[8].name]}</div>
              )}
            </div>
            <div className={styles.Concession_Info_Section_concessionInput}>
              <Dropdown
                dropdownname={flatfields[9].label}
                name={flatfields[9].name}
                results={flatfields[9].options?.map((opt) => opt.label) || []}
                value={values[flatfields[9].name] || ""}
                onChange={handleEmployeeChange(flatfields[9].name)}
                required={true} // Concession Written By is required when additionalConcession is true
              />
              {touched[flatfields[9].name] && errors[flatfields[9].name] && (
                <div className={styles.Concession_Info_Section_concessionError}>{errors[flatfields[9].name]}</div>
              )}
            </div>
            <div className={styles.Concession_Info_Section_concessionInput}>
              <InputBox
                label={flatfields[10].label}
                name={flatfields[10].name}
                placeholder={flatfields[10].placeholder}
                value={values[flatfields[10].name] || ""}
                required={true} // Reason is required when additionalConcession is true
                onChange={handleSectionChange}
              />
              {touched[flatfields[10].name] && errors[flatfields[10].name] && (
                <div className={styles.Concession_Info_Section_concessionError}>{errors[flatfields[10].name]}</div>
              )}
            </div>
          </>
        )}
      </div>
      {/* Navigation buttons in a single div */}
      <div className={styles.Concession_Info_Section_buttonRow}>
        <Button
          type="button"
          variant="secondary"
          buttonname="Back"
          lefticon={<BackArrow />} // Use the imported React component
          onClick={() => console.log("Go Back")}
        />
        <Button
          type="button"
          variant="primary"
          buttonname="Proceed To Add Address"
          righticon={<TrendingUpIcon />}
          onClick={handleSubmit}
        />
      </div>

      <a href="#" className={styles.concessionLinkButton}>
            <figure style={{ margin: 0, display: "flex", alignItems: "center" }}>
              <img src={SkipIcon} alt="Skip" style={{ width: 24, height: 24 }} />
            </figure>
            Skip all and proceed to payments
          </a>
    </div>
  );
};

// ConcessionInfoSection.validationSchema = concessionValidationSchema;

export default ConcessionInfoSection;