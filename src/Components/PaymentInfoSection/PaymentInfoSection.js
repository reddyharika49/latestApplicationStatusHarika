import React, { useState, useEffect } from "react";
import { useFormikContext } from "formik";
import Inputbox from "../../Widgets/Inputbox/Input_box";
import { Button as MUIButton } from "@mui/material";
import Button from "../../Widgets/Button/Button";
import { ReactComponent as TrendingUpIcon } from "../../Asserts/ApplicationStatus/Trending up.svg";
import Cash from "../../Asserts/ApplicationStatus/Cash (1).svg";
import DD from "../../Asserts/ApplicationStatus/DD (1).svg";
import Debit from "../../Asserts/ApplicationStatus/Debit Card.svg";
import Cheque from "../../Asserts/ApplicationStatus/Cheque (1).svg";
import Asterisk from "../../Asserts/ApplicationStatus/Asterisk";
import * as Yup from "yup";
import styles from "./PaymentInfoSection.module.css";

// Validation schema for PaymentInfoSection
const validationSchema = Yup.object().shape({
  payMode: Yup.string().required("Application Fee Pay Mode is required"),
  appFeeReceived: Yup.boolean(),
  // Conditionally validate appFeePayMode and its fields only when appFeeReceived is true
  appFeePayMode: Yup.string().when("appFeeReceived", {
    is: true,
    then: (schema) => schema.required("Pay Mode is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  paymentDate: Yup.date().when("payMode", {
    is: "Cash",
    then: (schema) => schema.required("Application Fee Pay Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  amount: Yup.string().when("payMode", {
    is: "Cash",
    then: (schema) => schema.required("Application Fee Amount is required").matches(/^\d+$/, "Amount must be numeric"),
    otherwise: (schema) => schema.notRequired(),
  }),
  receiptNumber: Yup.string().when("payMode", {
    is: "Cash",
    then: (schema) => schema.required("Receipt Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdPayDate: Yup.date().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("Application Fee Pay Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdAmount: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("Application Fee Amount is required").matches(/^\d+$/, "Amount must be numeric"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdReceiptNumber: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("Receipt Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdOrganisationName: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("Organisation Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdNumber: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("DD Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdCityName: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("City Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdBankName: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("Bank Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdBranchName: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("Branch Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdIfscCode: Yup.string().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("IFSC Code is required").matches(/^[A-Z0-9]{11}$/, "IFSC Code must be 11 alphanumeric characters"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainDdDate: Yup.date().when("payMode", {
    is: "DD",
    then: (schema) => schema.required("DD Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequePayDate: Yup.date().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Application Fee Pay Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeAmount: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Application Fee Amount is required").matches(/^\d+$/, "Amount must be numeric"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeReceiptNumber: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Receipt Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeOrganisationName: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Organisation Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeNumber: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Cheque Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeCityName: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("City Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeBankName: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Bank Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeBranchName: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Branch Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeIfscCode: Yup.string().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("IFSC Code is required").matches(/^[A-Z0-9]{11}$/, "IFSC Code must be 11 alphanumeric characters"),
    otherwise: (schema) => schema.notRequired(),
  }),
  mainChequeDate: Yup.date().when("payMode", {
    is: "Cheque",
    then: (schema) => schema.required("Cheque Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  // Conditionally validate appFeePayMode-related fields only when appFeeReceived is true
  appFeePayDate: Yup.date().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cash",
    then: (schema) => schema.required("Application Fee Pay Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  appFeeAmount: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cash",
    then: (schema) => schema.required("Application Fee Amount is required").matches(/^\d+$/, "Amount must be numeric"),
    otherwise: (schema) => schema.notRequired(),
  }),
  appFeeReceiptNo: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cash",
    then: (schema) => schema.required("Receipt Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdPayDate: Yup.date().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("Application Fee Pay Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdAmount: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("Application Fee Amount is required").matches(/^\d+$/, "Amount must be numeric"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdReceiptNumber: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("Receipt Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdOrganisationName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("Organisation Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdNumber: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("DD Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdCityName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("City Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdBankName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("Bank Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdBranchName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("Branch Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdIfscCode: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("IFSC Code is required").matches(/^[A-Z0-9]{11}$/, "IFSC Code must be 11 alphanumeric characters"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeDdDate: Yup.date().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "DD",
    then: (schema) => schema.required("DD Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequePayDate: Yup.date().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Application Fee Pay Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeAmount: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Application Fee Amount is required").matches(/^\d+$/, "Amount must be numeric"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeReceiptNumber: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Receipt Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeOrganisationName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Organisation Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeNumber: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Cheque Number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeCityName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("City Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeBankName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Bank Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeBranchName: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Branch Name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeIfscCode: Yup.string().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("IFSC Code is required").matches(/^[A-Z0-9]{11}$/, "IFSC Code must be 11 alphanumeric characters"),
    otherwise: (schema) => schema.notRequired(),
  }),
  feeChequeDate: Yup.date().when(["appFeeReceived", "appFeePayMode"], {
    is: (appFeeReceived, appFeePayMode) => appFeeReceived && appFeePayMode === "Cheque",
    then: (schema) => schema.required("Cheque Date is required").nullable(),
    otherwise: (schema) => schema.notRequired(),
  }),
});

const PaymentInfoSection = ({
  values,
  errors,
  touched,
  handleChange,
  setFieldValue,
  activeStep,
  setActiveStep,
  steps,
  handleNext,
  handleBack,
  validateForm,
  onFinish,
  onContinue,
  finishDisabled,
}) => {
  const { setErrors, setTouched } = useFormikContext();
  const [selectedPaymentMode, setSelectedPaymentMode] = useState(values.payMode || "Cash");
  const [selectedAppFeePayMode, setSelectedAppFeePayMode] = useState(values.appFeePayMode || "Cash");

  useEffect(() => {
    const payMode = values?.payMode || "Cash";
    const appFeePayMode = values?.appFeePayMode || "Cash";
    const appFeeReceived = !!values?.appFeeReceived; // force boolean
  
    setSelectedPaymentMode(payMode);
    setSelectedAppFeePayMode(appFeePayMode);
  
    // Reset errors and touched states when any of these change
    setErrors({});
    setTouched({});
  }, [
    values?.payMode ?? "Cash",
    values?.appFeeReceived ?? false,
    values?.appFeePayMode ?? "Cash"
  ]);

  const getPaymentModeFields = () => {
    switch (selectedPaymentMode) {
      case "Cash":
        return [
          { label: "Application Fee Pay Date", name: "paymentDate", placeholder: "Select Payment Date", type: "date", required: true },
          { label: "Application Fee Amount", name: "amount", placeholder: "Enter Amount (numbers only)", required: true },
          { label: "Receipt Number", name: "receiptNumber", placeholder: "Enter Receipt Number", required: true },
        ];
      case "DD":
        return [
          { label: "Application Fee Pay Date", name: "mainDdPayDate", placeholder: "Select Pay Date", type: "date", required: true },
          { label: "Application Fee Amount", name: "mainDdAmount", placeholder: "Enter Amount (numbers only)", required: true },
          { label: "Receipt Number", name: "mainDdReceiptNumber", placeholder: "Enter Receipt Number", required: true },
          { label: "Organisation Name", name: "mainDdOrganisationName", placeholder: "Enter Organisation Name", required: true },
          { label: "DD Number", name: "mainDdNumber", placeholder: "Enter DD Number", required: true },
          { label: "City Name", name: "mainDdCityName", placeholder: "Enter City Name", required: true },
          { label: "Bank Name", name: "mainDdBankName", placeholder: "Enter Bank Name", required: true },
          { label: "Branch Name", name: "mainDdBranchName", placeholder: "Enter Branch Name", required: true },
          { label: "IFSC Code", name: "mainDdIfscCode", placeholder: "Enter IFSC Code", required: true },
          { label: "DD Date", name: "mainDdDate", placeholder: "Select DD Date", type: "date", required: true },
        ];
      case "Cheque":
        return [
          { label: "Application Fee Pay Date", name: "mainChequePayDate", placeholder: "Select Pay Date", type: "date", required: true },
          { label: "Application Fee Amount", name: "mainChequeAmount", placeholder: "Enter Amount (numbers only)", required: true },
          { label: "Receipt Number", name: "mainChequeReceiptNumber", placeholder: "Enter Receipt Number", required: true },
          { label: "Organisation Name", name: "mainChequeOrganisationName", placeholder: "Enter Organisation Name", required: true },
          { label: "Cheque Number", name: "mainChequeNumber", placeholder: "Enter Cheque Number", required: true },
          { label: "City Name", name: "mainChequeCityName", placeholder: "Enter City Name", required: true },
          { label: "Bank Name", name: "mainChequeBankName", placeholder: "Enter Bank Name", required: true },
          { label: "Branch Name", name: "mainChequeBranchName", placeholder: "Enter Branch Name", required: true },
          { label: "IFSC Code", name: "mainChequeIfscCode", placeholder: "Enter IFSC Code", required: true },
          { label: "Cheque Date", name: "mainChequeDate", placeholder: "Select Cheque Date", type: "date", required: true },
        ];
      case "Credit/Debit Card":
        return [];
      default:
        return [];
    }
  };

  const getAppFeePaymentModeFields = () => {
    if (!values.appFeeReceived) return []; // Return empty array if not checked
    switch (selectedAppFeePayMode) {
      case "Cash":
        return [
          { label: "Application Fee Pay Date", name: "appFeePayDate", placeholder: "Select Pay Date", type: "date", required: true },
          { label: "Application Fee Amount", name: "appFeeAmount", placeholder: "Enter Amount (numbers only)", required: true },
          { label: "Receipt Number", name: "appFeeReceiptNo", placeholder: "Enter Receipt No (numbers only)", required: true },
        ];
      case "DD":
        return [
          { label: "Application Fee Pay Date", name: "feeDdPayDate", placeholder: "Select Pay Date", type: "date", required: true },
          { label: "Application Fee Amount", name: "feeDdAmount", placeholder: "Enter Amount (numbers only)", required: true },
          { label: "Receipt Number", name: "feeDdReceiptNumber", placeholder: "Enter Receipt Number", required: true },
          { label: "Organisation Name", name: "feeDdOrganisationName", placeholder: "Enter Organisation Name", required: true },
          { label: "DD Number", name: "feeDdNumber", placeholder: "Enter DD Number", required: true },
          { label: "City Name", name: "feeDdCityName", placeholder: "Enter City Name", required: true },
          { label: "Bank Name", name: "feeDdBankName", placeholder: "Enter Bank Name", required: true },
          { label: "Branch Name", name: "feeDdBranchName", placeholder: "Enter Branch Name", required: true },
          { label: "IFSC Code", name: "feeDdIfscCode", placeholder: "Enter IFSC Code", required: true },
          { label: "DD Date", name: "feeDdDate", placeholder: "Select DD Date", type: "date", required: true },
        ];
      case "Cheque":
        return [
          { label: "Application Fee Pay Date", name: "feeChequePayDate", placeholder: "Select Pay Date", type: "date", required: true },
          { label: "Application Fee Amount", name: "feeChequeAmount", placeholder: "Enter Amount (numbers only)", required: true },
          { label: "Receipt Number", name: "feeChequeReceiptNumber", placeholder: "Enter Receipt Number", required: true },
          { label: "Organisation Name", name: "feeChequeOrganisationName", placeholder: "Enter Organisation Name", required: true },
          { label: "Cheque Number", name: "feeChequeNumber", placeholder: "Enter Cheque Number", required: true },
          { label: "City Name", name: "feeChequeCityName", placeholder: "Enter City Name", required: true },
          { label: "Bank Name", name: "feeChequeBankName", placeholder: "Enter Bank Name", required: true },
          { label: "Branch Name", name: "feeChequeBranchName", placeholder: "Enter Branch Name", required: true },
          { label: "IFSC Code", name: "feeChequeIfscCode", placeholder: "Enter IFSC Code", required: true },
          { label: "Cheque Date", name: "feeChequeDate", placeholder: "Select Cheque Date", type: "date", required: true },
        ];
      case "Credit/Debit Card":
        return [];
      default:
        return [];
    }
  };

  const handleSectionChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (["amount", "appFeeAmount", "appFeeReceiptNo", "receiptNumber", "mainDdAmount", "feeDdAmount", "mainChequeAmount", "feeChequeAmount", "mainDdReceiptNumber", "feeDdReceiptNumber", "mainChequeReceiptNumber", "feeChequeReceiptNumber", "mainDdNumber", "feeDdNumber", "mainChequeNumber", "feeChequeNumber"].includes(name)) {
      finalValue = value.replace(/\D/g, '');
    }
    if (["mainDdIfscCode", "mainChequeIfscCode", "feeDdIfscCode", "feeChequeIfscCode"].includes(name)) {
      finalValue = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
    }
    setFieldValue(name, finalValue);
    console.log(`Field ${name} changed to:`, finalValue);
  };

  const renderPaymentModes = (name) => {
    const selected = values[name] || "Cash";
    const modes = [
      { label: "Cash", icon: Cash },
      { label: "DD", icon: DD },
      { label: "Cheque", icon: Cheque },
      { label: "Credit/Debit Card", icon: Debit },
    ];
    return (
      <nav className={styles.Payment_Info_Section_payment_category_options}>
        <ul className={styles.Payment_Info_Section_payment_nav_list}>
          {modes.map((mode) => (
            <li key={mode.label} className={styles.Payment_Info_Section_payment_nav_item}>
              <MUIButton
                type="button"
                className={`${styles.Payment_Info_Section_payment_category_label} ${selected === mode.label ? styles.Payment_Info_Section_active : ""}`}
                onClick={() => {
                  setFieldValue(name, mode.label);
                  if (name === "payMode") {
                    setSelectedPaymentMode(mode.label);
                  } else if (name === "appFeePayMode") {
                    setSelectedAppFeePayMode(mode.label);
                  }
                }}
              >
                <img src={mode.icon} alt={mode.label} className={styles.paymentIcon} />
                <span className={styles.Payment_Info_Section_payment_category_text}>{mode.label}</span>
              </MUIButton>
            </li>
          ))}
        </ul>
      </nav>
    );
  };

  const renderInput = (field) => {
    if (field.type === "custom") {
      return (
        <div key={field.name} className={styles.Payment_Info_Section_payment_input_group}>
          <div className={styles.Payment_Info_Section_payment_field_label_wrapper}>
            <label className={`${styles.Payment_Info_Section_payment_form_label} ${styles.Payment_Info_Section_payment_fw_semibold} ${styles.Payment_Info_Section_payment_small_label}`} htmlFor={field.name}>
              {field.label}
              {field.required && <Asterisk style={{ marginLeft: "4px" }} />}
            </label>
            <div className={styles.Payment_Info_Section_payment_line}></div>
          </div>
          {renderPaymentModes(field.name)}
          {touched[field.name] && errors[field.name] && (
            <span className={styles.Payment_Info_Section_payment_error_message}>{errors[field.name]}</span>
          )}
        </div>
      );
    } else if (field.type === "checkbox") {
      return (
        <div key={field.name} className={styles.Payment_Info_Section_payment_checkbox_group}>
          <label
            className={`${styles.Payment_Info_Section_payment_form_label} ${styles.Payment_Info_Section_payment_small_label}`}
            htmlFor={field.name}
          >
            {field.label}
          </label>
          <label className={styles.squareCheckbox}>
            <input
              type="checkbox"
              name={field.name}
              checked={values[field.name]}
              onChange={handleChange}
            />
            <span className={styles.checkmark}></span>
          </label>
          {touched[field.name] && errors[field.name] && (
            <span className={styles.Payment_Info_Section_payment_error_message}>
              {errors[field.name]}
            </span>
          )}
        </div>
      );
    } else {
      return (
        <div key={field.name} className={styles.Payment_Info_Section_payment_inputbox_wrapper}>
          <label className={styles.Payment_Info_Section_payment_form_label} htmlFor={field.name}>
            {field.label}
            {field.required && <Asterisk style={{ marginLeft: "4px" }} />}
          </label>
          <Inputbox
            id={field.name}
            name={field.name}
            type={field.type || "text"}
            placeholder={field.placeholder || `Enter ${field.label}`}
            value={values[field.name] || ""}
            onChange={handleSectionChange}
            error={touched[field.name] && errors[field.name]}
            required={field.required}
          />
          {touched[field.name] && errors[field.name] && (
            <span className={styles.Payment_Info_Section_payment_error_message}>{errors[field.name]}</span>
          )}
        </div>
      );
    }
  };

  return (
    <div className={styles.Payment_Info_Section_payment_info_section}>
      <div className={styles.Payment_Info_Section_payment_section_header}>
        <div className={styles.Payment_Info_Section_payment_header_content}>
          {renderInput({ label: "Application Fee Pay Mode", name: "payMode", type: "custom", required: true })}
        </div>
      </div>
      <div className={styles.Payment_Info_Section_payment_form_grid}>
        {getPaymentModeFields()
          .map((field) => renderInput(field))
          .reduce((rows, item, index) => {
            if (index % 3 === 0) rows.push([]);
            rows[rows.length - 1].push(item);
            return rows;
          }, [])
          .map((row, rowIndex) => (
            <div key={rowIndex} className={styles.Payment_Info_Section_payment_form_row}>
              {row}
              {row.length < 3 &&
                Array.from({ length: 3 - row.length }).map((_, padIndex) => (
                  <div key={`pad-${rowIndex}-${padIndex}`} className={styles.Payment_Info_Section_payment_empty_field}></div>
                ))}
            </div>
          ))}
      </div>
      {renderInput({ label: "Application Fee Received", name: "appFeeReceived", type: "checkbox" })}
      {values.appFeeReceived && (
        <>
          <div className={styles.Payment_Info_Section_payment_app_fee_section}>
            <div className={styles.Payment_Info_Section_payment_header_content}>
              {renderInput({ label: "Pay Mode", name: "appFeePayMode", type: "custom", required: true })}
              <div className={styles.Payment_Info_Section_payment_special_concession_block}>
                <h6 className={styles.Payment_Info_Section_payment_concession_value}>0</h6>
                <span className={styles.Payment_Info_Section_payment_concession_label}>Application Special Concession Value</span>
              </div>
            </div>
          </div>
          <div className={styles.Payment_Info_Section_payment_form_grid}>
            {getAppFeePaymentModeFields()
              .map((field) => renderInput(field))
              .reduce((rows, item, index) => {
                if (index % 3 === 0) rows.push([]);
                rows[rows.length - 1].push(item);
                return rows;
              }, [])
              .map((row, rowIndex) => (
                <div key={rowIndex} className={styles.Payment_Info_Section_payment_form_row}>
                  {row}
                  {row.length < 3 &&
                    Array.from({ length: 3 - row.length }).map((_, padIndex) => (
                      <div key={`pad-${rowIndex}-${padIndex}`} className={styles.Payment_Info_Section_payment_empty_field}></div>
                    ))}
                </div>
              ))}
          </div>
        </>
      )}
      <div className={styles.Payment_Info_Section_payment_form_actions}>
        <Button
          variant="secondary"
          type="button"
          buttonname="Continue to Confirmation"
          onClick={() => (onContinue ? onContinue() : handleBack())}
          disabled={activeStep === 0}
        />
        <Button
          type="submit"
          variant="primary"
          buttonname="Finish"
          righticon={<TrendingUpIcon />}
          disabled={finishDisabled}
        />
      </div>
    </div>
  );
};

PaymentInfoSection.validationSchema = validationSchema;

export default PaymentInfoSection;