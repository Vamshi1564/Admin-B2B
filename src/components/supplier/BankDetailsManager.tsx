import { useState } from "react";
import { API_URL } from "@/config/api";
type BankDetails = {
  account_holder: string;
  bank_name: string;
  account_number: string;
  ifsc: string;
  branch: string;

  bank_address: string; // ✅ ADD
  address: string; // ✅ ADD

  cancelled_cheque: File | string | null;
  gpay_number: string;
  gpay_name: string;
};

type Props = {
  bankDetails: BankDetails[];
  setBankDetails: React.Dispatch<React.SetStateAction<BankDetails[]>>;
};
const fields: { label: string; key: keyof BankDetails }[] = [
  { label: "Bank Name", key: "bank_name" },
  { label: "Account Name", key: "account_holder" },
  { label: "Account Number", key: "account_number" },
  { label: "IFSC Code", key: "ifsc" },
  { label: "Branch Name", key: "branch" },
  { label: "Bank Address", key: "bank_address" },
  { label: "Address", key: "address" },

  // ❌ DO NOT include cancelled_cheque here
];
const BankDetailsManager = ({ bankDetails, setBankDetails }: Props) => {
  const [gpay, setGpay] = useState({
    number: "",
    name: "",
  });

  const handleChange = (index: number, key: keyof BankDetails, value: any) => {
    const updated = [...bankDetails];

    if (!updated[index]) {
      updated[index] = {
        account_holder: "",
        bank_name: "",
        account_number: "",
        ifsc: "",
        branch: "",
        bank_address: "",
        address: "",
        gpay_number: "",
        gpay_name: "",
        cancelled_cheque: null,
      };
    }

    updated[index] = {
      ...updated[index],
      [key]: value,
    };

    setBankDetails(updated);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div className="bg-[#0c2d67] text-white text-center py-1 px-6 rounded-md font-semibold w-full">
          Bank Details
        </div>
      </div>

      <div className="bg-[#66FFFF] p-4 rounded-xl border border-black">
        <div className="bg-[#fff] p-4 rounded-xl">
          <div className="grid grid-cols-3 gap-6">
            {/* ================= LEFT SIDE ================= */}
            <div className="col-span-1">
              {[0, 1].map((bankIndex) => (
                <div key={bankIndex} className="mb-4">
                  {/* TITLE */}
                  <div className="text-sm font-semibold mb-2">
                    Bank {bankIndex + 1}
                  </div>

                  {fields.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center gap-1 mt-[2px]"
                    >
                      {/* LABEL */}
                      <div className="bg-[#0c2d67] text-white text-xs font-semibold px-2 py-1 h-7 flex items-center w-36 rounded-[5px] border-2 border-gray-700">
                        {item.label}
                      </div>

                      {/* INPUT */}

                      <input
                        value={
                          typeof bankDetails[bankIndex]?.[item.key] === "string"
                            ? bankDetails[bankIndex]?.[item.key]
                            : ""
                        }
                        onChange={(e) =>
                          handleChange(bankIndex, item.key, e.target.value)
                        }
                        className="flex-1 h-7 px-2 py-1 text-xs bg-[#fff] border-2 border-gray-700 rounded-[5px] outline-none"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* ================= CENTER ================= */}
            <div className="flex flex-col items-center justify-start">
              {/* CHEQUE PREVIEW */}
              <div className="w-[260px] h-[85%] mt-7 bg-[#d6c4c4] border border-black rounded-md flex items-center justify-center">
                {bankDetails[0]?.cancelled_cheque ? (
                  <img
                    src={
                      typeof bankDetails[0].cancelled_cheque === "string"
                        ? `${API_URL}/${String(
                            bankDetails[0].cancelled_cheque,
                          ).replace(/^\/+/, "")}`
                        : URL.createObjectURL(
                            bankDetails[0].cancelled_cheque as File,
                          )
                    }
                    className="
      w-full h-full
      object-contain
    "
                  />
                ) : (
                  <span className="text-gray-600 text-sm">Preview</span>
                )}
              </div>

              {/* BUTTONS */}
              <div className="flex gap-10 mt-3">
                <label className="bg-[#FFFF00] w-28 text-center px-4 py-1 text-xs border-2 border-gray-700 rounded-[5px] cursor-pointer">
                  Upload
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      handleChange(0, "cancelled_cheque", e.target.files?.[0])
                    }
                  />
                </label>

                <button
                  onClick={() => handleChange(0, "cancelled_cheque", null)}
                  className="bg-[#FFC000] w-28 px-4 py-1 text-xs border-2 border-gray-700 rounded-[5px]"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* ================= RIGHT SIDE ================= */}
            <div className="col-span-1 flex flex-col gap-4 mt-6">
              {[0, 1].map((bankIndex) => (
                <div key={bankIndex}>
                  <div className="text-sm font-semibold mb-2">
                    Bank {bankIndex + 1} GPay
                  </div>

                  <div className="flex items-center gap-1 mt-[2px]">
                    <div className="bg-[#0c2d67] text-white text-xs font-semibold px-2 h-7 flex items-center w-36 border-2 border-gray-700 rounded-[5px]">
                      Gpay Number
                    </div>

                    <input
                      value={bankDetails[bankIndex]?.gpay_number || ""}
                      onChange={(e) =>
                        handleChange(bankIndex, "gpay_number", e.target.value)
                      }
                      className="flex-1 h-7 px-2 text-xs bg-[#fff] border-2 border-gray-700 rounded-[5px] outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 mt-[2px]">
                    <div className="bg-[#0c2d67] text-white text-xs font-semibold px-2 h-7 flex items-center w-36 border-2 border-gray-700 rounded-[5px]">
                      Gpay Name
                    </div>

                    <input
                      value={bankDetails[bankIndex]?.gpay_name || ""}
                      onChange={(e) =>
                        handleChange(bankIndex, "gpay_name", e.target.value)
                      }
                      className="flex-1 h-7 px-2 text-xs bg-[#fff] border-2 border-gray-700 rounded-[5px] outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankDetailsManager;
