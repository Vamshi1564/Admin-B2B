import { useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { API_URL } from "@/config/api";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useParams } from "react-router-dom";
import PropertyDetails, {
  AmenitiesManager,
} from "@/components/supplier/PropertyDetails";
import StaffManager from "@/components/supplier/StaffManager";
import PricingManager from "@/components/supplier/PricingManager";
import MediaManager from "@/components/supplier/MediaManager";
// import AmenitiesManager from "@/components/supplier/AmenitiesManager";
import SightSeeingManager from "@/components/supplier/SightSeeingManager";
import QAManager from "@/components/supplier/QAManager";
import BookingPoliciesManager from "@/components/supplier/BookingPoliciesManager";
import CancellationPoliciesManager from "@/components/supplier/CancellationPoliciesManager";
import CheckinManager from "@/components/supplier/CheckinManager";
import BankDetailsManager from "@/components/supplier/BankDetailsManager";
import AddressManager from "@/components/supplier/AddressManager";
import AnnualChargesManager from "@/components/supplier/AnnualChargesManager ";

import {
  Building2,
  Users,
  IndianRupee,
  Image,
  Sparkles,
  Map,
  HelpCircle,
  FileText,
  Ban,
  Clock,
  Landmark,
} from "lucide-react";

/* ===================== TABS ===================== */

const TABS = [
  "Overview",
  "Address",
  "Rooms Rates",
  "Staff Details",
  "Question & Answers",
  "Booking & Cancellation Policy",
  "Bank Details",
  "Media",
  "Annual Charges",
];

export default function AdminAddProperty() {
  const navigate = useNavigate();
  const { supplierId, id } = useParams();
  const isEditMode = !!id;
  const [activeTab, setActiveTab] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [propertyDraftId, setPropertyDraftId] = useState<number | null>(null);
  const [amenities, setAmenities] = useState<string[]>([]);
  const location = useLocation();
  const [propertyStatus, setPropertyStatus] = useState("");

  const updateStatus = async (status: string) => {
  try {
    const res = await fetch(
      `${API_URL}/api/admin/property-status/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    if (!res.ok) {
      throw new Error("Failed");
    }

    setPropertyStatus(status);

    toast.success(`Property ${status} successfully`);
  } catch (err) {
    console.error(err);
    toast.error("Failed to update property status");
  }
};

  const isViewMode = location.pathname.includes("/view/");
  /* ================= BASIC DETAILS ================= */

  const [form, setForm] = useState({
    name: "",
    full_overview: "",
    category: "",
    state: "",
    city: "",
    area: "",
    pincode: "",
    address: "",
    landmark: "",

    // ✅ ADD THESE
    address_type: "",
    address1: "",
    address2: "",
    country: "",

    hotel_address_type: "",
    hotel_address1: "",
    hotel_address2: "",
    hotel_area: "",
    hotel_landmark: "",
    hotel_pincode: "",
    hotel_city: "",
    hotel_state: "",
    hotel_country: "",

    contacts: [""],
    emails: [""],
    total_rooms: "",
    hotel_remarks: "",
  });
  // const [pricingData, setPricingData] = useState({
  //   validFrom: "",
  //   validTo: "",
  //   meals: {
  //     lunchAdult: "",
  //     lunchChild: "",
  //     dinnerAdult: "",
  //     dinnerChild: ""
  //   }
  // });

  const [pricingData, setPricingData] = useState({
    validFrom: "",
    validTo: "",
    meals: {
      lunchAdult: "",
      lunchChild: "",
      dinnerAdult: "",
      dinnerChild: "",
    },
    check_in_time: "",
    check_out_time: "",
    is_24hr_checkin: true,
  });

const attachMealsToRooms = (
  rooms: any[] = [],
  meals: any[] = []
) => {

  if (!Array.isArray(rooms)) return [];

  return rooms.map((room) => ({
    ...room,
    meals: meals
      .filter((m) => m.room_id === room.id)
      .map((m) => ({
        name: m.meal_name,
        price: String(m.price),
        available: m.is_available === 1,
      })),
  }));

};

  const loadPropertyForEdit = async () => {
    
    try {
      
      const res = await fetch(`${API_URL}/api/properties/${id}/full`);

      const data = await res.json();

      if (!data) return;
console.log("ROOMS FROM API", data.rooms);
console.log("RATES FROM API", data.rates);
console.log("CHECKIN FROM API", data.checkin);
      setPropertyDraftId(data.property?.id);

      const property = data.property || {};
setPropertyStatus(property.status || "Pending");
      setForm((prev) => ({
        ...prev,

        name: property.name || "",
        full_overview: property.full_overview || "",

        category: property.category || "",
        state: property.state || "",
        city: property.city || "",
        area: property.area || "",
        pincode: property.pincode || "",

        address_type: property.address_type || "",

        address1: property.address1 || "",

        address2: property.address2 || "",

        country: property.country || "",

        landmark: property.landmark || "",

        hotel_address_type: property.hotel_address_type || "",

        hotel_address1: property.hotel_address1 || "",

        hotel_address2: property.hotel_address2 || "",

        hotel_area: property.hotel_area || "",

        hotel_landmark: property.hotel_landmark || "",

        hotel_pincode: property.hotel_pincode || "",

        hotel_city: property.hotel_city || "",

        hotel_state: property.hotel_state || "",

        hotel_country: property.hotel_country || "",

        contacts: property.contact ? JSON.parse(property.contact) : [""],

        emails: property.email ? JSON.parse(property.email) : [""],

        total_rooms: property.total_rooms || "",

        hotel_remarks: property.hotel_remarks || "",
      }));

      setExistingCertificate(property.registration_certificate || "");

      setExistingImages(data.images || []);
      setExistingVideos(data.videos || []);

      setAmenities(
        (data.amenities || []).map((a: any) =>
          typeof a === "string" ? a : a.amenity_name,
        ),
      );

      setSightSeeing(data.sightseeing || []);

      setFaqs(data.faqs || []);

      setPolicies(
        data.policies || {
          booking_policy: "",
          cancellation_policy: "",
          child_policy: "",
          pet_policy: "",
          terms: "",
        },
      );

      setCancellationRules(data.cancellation_rules || []);

      setCheckinData(data.checkin || {});

      const mealsData = data.meals || [];

    const getMealPrice = (mealName: string) => {
  return (
    mealsData.find(
      (m: any) => m.meal_name === mealName
    )?.price || ""
  );
};
console.log("CHECKIN DATA", data.checkin);
      setPricingData({
        validFrom: data.rooms?.[0]?.valid_from || "",

        validTo: data.rooms?.[0]?.valid_to || "",

   
         meals: {
    lunchAdult:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Lunch Adult"
      )?.price || "",

    lunchChild:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Lunch Child"
      )?.price || "",

    dinnerAdult:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Dinner Adult"
      )?.price || "",

    dinnerChild:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Dinner Child"
      )?.price || "",
  },

  check_in_time:
    data.checkin?.check_in_time || "",

  check_out_time:
    data.checkin?.check_out_time || "",

  is_24hr_checkin:
    Boolean(data.checkin?.is_24hr_checkin),
});

      const groupedRooms: any = {};

   (data.rooms || []).forEach((room: any) => {

  const roomRates =
    data.rates?.filter((r: any) => r.room_id === room.id) || [];

  const rateTypeNumber = Number(room.rate_type || 0);

  if (!groupedRooms[rateTypeNumber]) {

 groupedRooms[rateTypeNumber] = {
  rate_type: rateTypeNumber,

  validFrom: room.valid_from
    ? room.valid_from.split("T")[0]
    : "",

  validTo: room.valid_to
    ? room.valid_to.split("T")[0]
    : "",

  meals: {
    lunchAdult:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Lunch Adult"
      )?.price || "",

    lunchChild:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Lunch Child"
      )?.price || "",

    dinnerAdult:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Dinner Adult"
      )?.price || "",

    dinnerChild:
      data.meals?.find(
        (m: any) => m.meal_name === "Extra Dinner Child"
      )?.price || "",
  },

  check_in_time:
    data.checkin?.check_in_time || "",

  check_out_time:
    data.checkin?.check_out_time || "",

  is_24hr_checkin:
    Boolean(data.checkin?.is_24hr_checkin),

  rooms: [],
};

  }

  const getRate = (plan: string) =>
    roomRates.find((r: any) => r.plan === plan)?.base_price || "";

  groupedRooms[rateTypeNumber].rooms.push({
    id: room.id,

    type: room.type || "",

    rooms: room.rooms_count || "",

    single: getRate("EP"),

    cpai: getRate("CP"),

    mapai: getRate("MAP"),

    apai: getRate("AP"),

    extraAdult: roomRates[0]?.extra_adult_price || "",

    childBed: roomRates[0]?.child_with_bed_price || "",

    childNoBed: roomRates[0]?.child_without_bed_price || "",
  });

});
console.log("GROUPED ROOMS", groupedRooms);
      setRooms(Object.values(groupedRooms));

     const formattedStaff =
  (data.staff || []).map((s: any) => {

    const phones =
      typeof s.phones === "string"
        ? JSON.parse(s.phones)
        : s.phones || [];

    const emails =
      typeof s.emails === "string"
        ? JSON.parse(s.emails)
        : s.emails || [];

    return {
      firstName: s.name
        ? s.name.split(" ")[0]
        : "",

      lastName: s.name
        ? s.name.split(" ").slice(1).join(" ")
        : "",

      post: s.designation || "",

      reservation_type: s.reservation_type || "",

      city: s.city || "",

      // Phones
      cell1: s.mobile || phones[0] || "",
      cell2: s.alternate_mobile || phones[1] || "",
      landline: phones[2] || "",

      landmark: s.landmark || "",

      // Emails
      email1: s.email || emails[0] || "",
      email2: emails[1] || "",

      extension: s.extension || "",

      photo: s.photo || null,

      is_active: !!s.is_active,
      show_phones: !!s.show_phones,
      show_emails: !!s.show_emails,
      show_photo: !!s.show_photo,

      active_fields:
        typeof s.active_fields === "string"
          ? JSON.parse(s.active_fields)
          : s.active_fields || {},
    };
  });

setStaff(formattedStaff);

      const parsedBanks = data.bank_details || [];

      setBankDetails(
        parsedBanks.length
          ? parsedBanks.map((b: any) => ({
              account_holder: b.account_holder || "",

              bank_name: b.bank_name || "",

              account_number: b.account_number || "",

              ifsc: b.ifsc || "",

              branch: b.branch || "",

              bank_address: b.bank_address || "",

              address: b.address || "",

              gpay_number: b.gpay_number || "",

              gpay_name: b.gpay_name || "",

              cancelled_cheque: b.cancelled_cheque || null,
            }))
          : [{ ...emptyBank }, { ...emptyBank }],
      );



      setAnnualCharges(
        data.annual_charges?.[0] || {
          maintenance_amount: "",
          maintenance_note: "",
          service_amount: "",
          service_note: "",
          gst_amount: "",
          gst_note: "",
          extra_amount: "",
          extra_note: "",
        },
      );
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (isEditMode) {
      loadPropertyForEdit();
    } else if (supplierId) {
      loadDraft();
    }
  }, [supplierId, id]);
  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleBack = () => {
    setShowCancelPopup(true);
  };

  const confirmCancel = () => {
    navigate("/users");
  };

  const closePopup = () => {
    setShowCancelPopup(false);
  };

  /* ================= STATES ================= */

  const [rooms, setRooms] = useState<any[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [videos, setVideos] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<any[]>([]);
  const [existingVideos, setExistingVideos] = useState<any[]>([]);
  const [deletedVideoIds, setDeletedVideoIds] = useState<number[]>([]);
const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);

  const [existingCertificate, setExistingCertificate] = useState("");
  const [videoLinks, setVideoLinks] = useState<string[]>([]);
  const [coverIndex, setCoverIndex] = useState<number | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  const [sightseeing, setSightSeeing] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [policies, setPolicies] = useState({
    booking_policy: "",
    cancellation_policy: "",
    child_policy: "",
    pet_policy: "",
    terms: "",
  });
  const [cancellationRules, setCancellationRules] = useState<any[]>([]);
  const [checkinData, setCheckinData] = useState<any>({});

  const [certificate, setCertificate] = useState<File | null>(null);

  type BankDetails = {
    account_holder: string;
    bank_name: string;
    account_number: string;
    ifsc: string;
    branch: string;
    bank_address: string;
    address: string;
    gpay_number: string;
    gpay_name: string;
    cancelled_cheque: File | null;
  };

  const emptyBank: BankDetails = {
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

  const [bankDetails, setBankDetails] = useState<BankDetails[]>([
    { ...emptyBank },
    { ...emptyBank }, // ✅ BANK 2 FIXED
  ]);

  // const [bankDetails, setBankDetails] = useState<BankDetails[]>([
  //   {
  //     account_holder: "",
  //     bank_name: "",
  //     account_number: "",
  //     ifsc: "",
  //     branch: "",

  //     bank_address: "",
  //     address: "",

  //     gpay_number: "",
  //     gpay_name: "",

  //     cancelled_cheque: null,
  //   },
  // ]);

  const [annualCharges, setAnnualCharges] = useState({
    maintenance_amount: "",
    maintenance_note: "",
    service_amount: "",
    service_note: "",
    gst_amount: "",
    gst_note: "",
    extra_amount: "",
    extra_note: "",
  });

  // ✅ ADD HERE 👇👇👇
  const validateTab = () => {
    // TAB 0 → Overview
    if (activeTab === 0) {
      if (!form.name) return "Property name is required";
    }

    // TAB 2 → Rooms
    if (activeTab === 2) {
      if (!rooms.length) return "Add at least one room";
    }

    // TAB 6 → Bank
    if (activeTab === 6) {
      if (!bankDetails[0]?.account_holder)
        return "Account holder name required";
    }

    return null;
  };

  const validateAll = () => {
    if (!form.name) return { tab: 0, msg: "Enter property name" };
    // if (!form.category) return { tab: 0, msg: "Select category" };
    // if (!form.state) return { tab: 0, msg: "Select state" };
    // if (!form.city) return { tab: 0, msg: "Select city" };

    if (!rooms.length) return { tab: 2, msg: "Add rooms" };

    if (!bankDetails[0]?.account_holder)
      return { tab: 6, msg: "Enter bank details" };

    return null;
  };

const loadDraft = async () => {
  try {
    const res = await fetch(
      `${API_URL}/api/properties/get-draft/${supplierId}`
    );

    const data = await res.json();

    if (!data) return;

    const safeParse = (value: any, fallback: any) => {
      try {
        if (!value) return fallback;

        if (typeof value === "object") {
          return value;
        }

        return JSON.parse(value);
      } catch (err) {
        console.error("JSON Parse Failed:", value);
        return fallback;
      }
    };

    console.log("FORM =", data.form);
    console.log("POLICIES =", data.policies);
    console.log("ANNUAL =", data.annual_charges);
    console.log("MEALS =", data.meals);
    console.log("CHECKIN =", data.checkin_data);

    const roomsData = safeParse(data.rooms, []);

    const mealsData = safeParse(data.meals, {
      lunchAdult: "",
      lunchChild: "",
      dinnerAdult: "",
      dinnerChild: "",
    });

    const parsedCheckin = safeParse(data.checkin_data, {
      check_in_time: "",
      check_out_time: "",
      is_24hr_checkin: false,
    });

    const updatedRooms = roomsData;

    setPropertyDraftId(data.id);

    setForm(safeParse(data.form, form));

    setRooms(updatedRooms);

    const normalRate =
      roomsData.find(
        (r: any) => Number(r.rate_type) === 0
      ) || {};

    setPricingData((prev: any) => ({
      ...prev,

      meals:
        normalRate.meals ||
        mealsData || {
          lunchAdult: "",
          lunchChild: "",
          dinnerAdult: "",
          dinnerChild: "",
        },

      check_in_time:
        normalRate.check_in_time ||
        parsedCheckin.check_in_time ||
        "",

      check_out_time:
        normalRate.check_out_time ||
        parsedCheckin.check_out_time ||
        "",

      is_24hr_checkin:
        normalRate.is_24hr_checkin ??
        parsedCheckin.is_24hr_checkin ??
        false,
    }));

    setStaff(safeParse(data.staff, []));

    setAmenities(safeParse(data.amenities, []));

    setSightSeeing(
      safeParse(data.sightseeing, [])
    );

    setFaqs(
      safeParse(data.faqs, [])
    );

    setPolicies(
      safeParse(data.policies, {})
    );

    setCancellationRules(
      safeParse(
        data.cancellation_rules,
        []
      )
    );

    setCheckinData(parsedCheckin);

    const parsedBanks =
      safeParse(data.bank_details, []);

    setBankDetails(
      parsedBanks.length
        ? parsedBanks.map((b: any) => ({
            account_holder:
              b.account_holder || "",
            bank_name:
              b.bank_name || "",
            account_number:
              b.account_number || "",
            ifsc: b.ifsc || "",
            branch:
              b.branch || "",
            bank_address:
              b.bank_address || "",
            address:
              b.address || "",
            gpay_number:
              b.gpay_number || "",
            gpay_name:
              b.gpay_name || "",
            cancelled_cheque:
              null,
          }))
        : [
            { ...emptyBank },
            { ...emptyBank },
          ]
    );

    setAnnualCharges(
      safeParse(data.annual_charges, {
        maintenance_amount: "",
        maintenance_note: "",
        service_amount: "",
        service_note: "",
        gst_amount: "",
        gst_note: "",
        extra_amount: "",
        extra_note: "",
      })
    );

    setVideoLinks(
      safeParse(data.video_links, [])
    );
  } catch (err) {
    console.error(
      "Draft load error:",
      err
    );
  }
};

  /* ================= NAVIGATION ================= */
const saveAndContinue = async () => {

  const error = validateTab();

  if (error) {
    toast.error(error);
    return;
  }

  await saveDraft();

  if (activeTab < TABS.length - 1) {
    setActiveTab((prev) => prev + 1);
  }
};
  const nextTab = () => {
    if (activeTab < TABS.length - 1) {
      setActiveTab((prev) => prev + 1);
    }
  };

  const prevTab = () => {
    if (activeTab > 0) {
      setActiveTab((prev) => prev - 1);
    }
  };

 const saveDraft = async () => {
  try {
    const formData = new FormData();

    formData.append("form", JSON.stringify(form));

    if (supplierId) {
      formData.append("supplier_id", String(supplierId));
    }

    formData.append("rooms", JSON.stringify(rooms));
    formData.append("staff", JSON.stringify(staff));

    const normalRate =
      rooms.find(
        (r: any) => Number(r.rate_type) === 0
      ) || {};

    // Meals
    formData.append(
      "meals",
      JSON.stringify(
        normalRate.meals || {}
      )
    );

    // Checkin / Checkout
    const finalCheckin = {
      ...checkinData,

      check_in_time:
        normalRate.check_in_time || "",

      check_out_time:
        normalRate.check_out_time || "",

      is_24hr_checkin:
        normalRate.is_24hr_checkin || false,
    };

    formData.append(
      "checkin_data",
      JSON.stringify(finalCheckin)
    );

    formData.append(
      "amenities",
      JSON.stringify(amenities)
    );

    formData.append(
      "sightseeing",
      JSON.stringify(sightseeing)
    );

    formData.append(
      "faqs",
      JSON.stringify(faqs)
    );

    formData.append(
      "policies",
      JSON.stringify(policies)
    );

    formData.append(
      "cancellation_rules",
      JSON.stringify(cancellationRules)
    );

    formData.append(
      "bank_details",
      JSON.stringify(bankDetails)
    );

    formData.append(
      "annual_charges",
      JSON.stringify(annualCharges)
    );

    formData.append(
      "contacts",
      JSON.stringify(form.contacts)
    );

    formData.append(
      "emails",
      JSON.stringify(form.emails)
    );

    formData.append(
      "hotel_address1",
      form.hotel_address1
    );

    formData.append(
      "hotel_address2",
      form.hotel_address2
    );

    formData.append(
      "hotel_area",
      form.hotel_area
    );

    formData.append(
      "hotel_landmark",
      form.hotel_landmark
    );

    formData.append(
      "hotel_pincode",
      form.hotel_pincode
    );

    formData.append(
      "hotel_city",
      form.hotel_city
    );

    formData.append(
      "hotel_state",
      form.hotel_state
    );

    formData.append(
      "hotel_country",
      form.hotel_country
    );

    formData.append(
      "video_links",
      JSON.stringify(videoLinks)
    );

    if (isEditMode && id) {
      formData.append(
        "property_id",
        String(id)
      );
    } else if (propertyDraftId) {
      formData.append(
        "property_id",
        String(propertyDraftId)
      );
    }
    

    const res = await fetch(
      `${API_URL}/api/properties/save-draft`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.message);
      return;
    }

    setPropertyDraftId(data.propertyId);

    toast.success("Draft saved");
  } catch (err) {
    console.error(err);
    toast.error("Draft save failed");
  }
};

const submitProperty = async () => {

  console.log("FORM DATA BEFORE SUBMIT", form);

  const validation = validateAll();

  if (validation) {
    toast.error(validation.msg);
    setActiveTab(validation.tab);
    return;
  }
  if (submitting) return;
  setSubmitting(true);

  try {

    if (!supplierId && !isEditMode) {
      toast.error("Please login again");
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([k, v]) => {

      if (k === "contacts" || k === "emails") return;

      if (typeof v === "string") {
        formData.append(k, v);
      }

    });

    formData.append("supplier_id", String(supplierId));

    formData.append(
      "contacts",
      JSON.stringify(form.contacts)
    );

    formData.append(
      "emails",
      JSON.stringify(form.emails)
    );

    formData.append(
      "rooms",
      JSON.stringify(rooms)
    );

    formData.append(
      "staff",
      JSON.stringify(staff)
    );

    formData.append(
      "amenities",
      JSON.stringify(amenities)
    );

    formData.append(
      "coverIndex",
      String(coverIndex ?? 0)
    );

    formData.append(
      "sightseeing",
      JSON.stringify(sightseeing)
    );

    formData.append(
      "faqs",
      JSON.stringify(faqs)
    );

    formData.append(
      "policies",
      JSON.stringify(policies)
    );

    formData.append(
      "cancellation_rules",
      JSON.stringify(cancellationRules)
    );
formData.append(
  "deleted_video_ids",
  JSON.stringify(deletedVideoIds)
);

formData.append(
  "deleted_image_ids",
  JSON.stringify(deletedImageIds)
);
    const normalRate =
      rooms.find(
        (r: any) => Number(r.rate_type) === 0
      ) || {};

    formData.append(
      "valid_from",
      normalRate.validFrom || ""
    );

    formData.append(
      "valid_to",
      normalRate.validTo || ""
    );

    formData.append(
      "meals",
      JSON.stringify(
        normalRate.meals || {}
      )
    );

    formData.append(
      "checkin_data",
      JSON.stringify({
        check_in_time:
          normalRate.check_in_time || "",

        check_out_time:
          normalRate.check_out_time || "",

        is_24hr_checkin:
          normalRate.is_24hr_checkin || false,
      })
    );

    console.log("NORMAL RATE", normalRate);

    console.log(
      "MEALS TO SAVE",
      normalRate.meals
    );

    console.log(
      "CHECKIN TO SAVE",
      {
        check_in_time:
          normalRate.check_in_time,

        check_out_time:
          normalRate.check_out_time,

        is_24hr_checkin:
          normalRate.is_24hr_checkin,
      }
    );

    formData.append(
      "annual_charges",
      JSON.stringify(annualCharges)
    );

    if (certificate instanceof File) {
      formData.append(
        "certificate",
        certificate
      );
    }

    images.forEach((img) => {
      formData.append("images", img);
    });

    videos.forEach((video) => {
      formData.append("videos", video);
    });

    formData.append(
      "video_links",
      JSON.stringify(videoLinks)
    );

    staff.forEach((member) => {

      if (
        member.photo &&
        member.photo instanceof File
      ) {
        formData.append(
          "staffPhotos",
          member.photo
        );
      }

    });

    formData.append(
      "bank_details",
      JSON.stringify(bankDetails)
    );

    bankDetails.forEach((bank) => {

      if (
        bank.cancelled_cheque &&
        bank.cancelled_cheque instanceof File
      ) {
        formData.append(
          "cancelledCheque",
          bank.cancelled_cheque
        );
      }

    });

   // Edit Property
if (isEditMode && id) {
  formData.append(
    "property_id",
    String(id)
  );
}

// Draft Property -> Convert draft to real property
else if (propertyDraftId) {
  formData.append(
    "property_id",
    String(propertyDraftId)
  );
}

    const res = await fetch(
      `${API_URL}/api/properties/add-property`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();

    if (!res.ok) {
      toast.error(
        data.message ||
        "Failed to create property"
      );
      return;
    }

    toast.success(
      isEditMode
        ? "Property updated successfully 🎉"
        : "Property created successfully 🎉"
    );

    setTimeout(() => {
      navigate("/properties");
    }, 1200);

  } catch (err) {

    console.error(err);

    toast.error("Server error");

  } finally {

    setSubmitting(false);

  }
};

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  useEffect(() => {
    const fetchSupplier = async () => {
      const res = await fetch(`${API_URL}/api/admin/supplier/${supplierId}`);
      const data = await res.json();

      setForm((prev) => ({
        ...prev,
        name: data.company_name,
        category: data.category, // ✅ auto fill
        city: data.city, // optional
        state: data.state,
      }));
    };

    if (supplierId && !isEditMode) {
      fetchSupplier();
    }
  }, [supplierId]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/auth/categories`);
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories");
      }
    };

    fetchCategories();
  }, []);

  return (
    <AdminLayout>
      <div className={`space-y-2 ${isViewMode ? "view-mode" : ""}`}>
        {/* PAGE HEADER */}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              {isEditMode ? "Edit Property" : "Add Property"}
            </h1>
            <p className="text-muted-foreground">
              Create a new hotel / resort property
            </p>
          </div>

          <Button variant="outline" onClick={handleBack}>
            ← Back
          </Button>
        </div>

        {showCancelPopup && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-[380px]">
              <h2 className="text-lg font-semibold mb-2">
                Cancel Property Entry
              </h2>

              <p className="text-sm text-muted-foreground mb-6">
                Do you want to cancel this entry? All unsaved data will be lost.
              </p>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={closePopup}>
                  No
                </Button>

                <Button variant="destructive" onClick={confirmCancel}>
                  Yes, Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
{isViewMode && (
  <div className="flex justify-between items-center bg-white border rounded-md p-4 mb-3">
    
    <div className="flex items-center gap-3">
      <span className="font-semibold">Status:</span>

      <span
        className={`px-3 py-1 rounded text-sm font-medium
        ${
          propertyStatus === "Approved"
            ? "bg-green-100 text-green-700"
            : propertyStatus === "Rejected"
            ? "bg-red-100 text-red-700"
            : propertyStatus === "Deleted"
            ? "bg-red-200 text-red-800"
            : "bg-yellow-100 text-yellow-700"
        }`}
      >
        {propertyStatus}
      </span>
    </div>

    {propertyStatus === "Pending" && (
      <div className="flex gap-3">
        <Button
          onClick={() => updateStatus("Approved")}
          className="bg-green-600 hover:bg-green-700"
        >
          Approve
        </Button>

        <Button
          onClick={() => updateStatus("Rejected")}
          variant="destructive"
        >
          Reject
        </Button>
      </div>
    )}

    {propertyStatus === "Deleted" && (
      <Button
        onClick={() => updateStatus("Approved")}
        className="bg-green-600 hover:bg-green-700"
      >
        Restore Property
      </Button>
    )}
  </div>
)}
        <div className="w-full bg-[#66FFFF] rounded-md px-4 py-1 flex gap-4 items-center mb-0">
          {/* Company Name */}
          <div className="bg-[#0c2d67] text-white text-center py-1 px-6 rounded-md font-semibold w-full">
            <span className="bg-[#002060] text-white px-3 py-1 rounded-md text-sm font-medium">
              Category: {form.category || "N/A"}
            </span>
          </div>
        </div>

        

        {/* TOP INFO BAR */}

        <div className="w-full bg-[#66FFFF] rounded-md px-4 py-1 flex gap-4 items-center mb-0">
          {/* Company Name */}
          <div className="flex items-center gap-2">
            <span className="bg-[#002060] text-white px-3 py-1 rounded-md text-sm font-medium">
              Property Name
            </span>
            <div className="bg-[#b2f5f5] px-4 py-1 rounded-md min-w-[250px] text-sm border-2 border-black">
              {form.name || "N/A"}
            </div>
          </div>

          {/* Type of Company */}
          <div className="flex items-center gap-2">
            <span className="bg-[#002060] text-white px-3 py-1 rounded-md text-sm font-medium">
              Type of Company
            </span>
            <div className="bg-[#b2f5f5] px-4 py-1 rounded-md min-w-[250px] text-sm border-2 border-black">
              {form.category || "N/A"}
            </div>
          </div>

          {/* City */}
          <div className="flex items-center gap-2">
            <span className="bg-[#002060] text-white px-3 py-1 rounded-md text-sm font-medium">
              City
            </span>

            <div className="bg-[#b2f5f5] px-4 py-1 rounded-md min-w-[250px] text-sm border-2 border-black">
              {form.city || "N/A"}
            </div>
          </div>
        </div>

        {/* TABS */}

        <div className="flex w-full bg-[#66FFFF] overflow-hidden rounded-md border-2 border-black">
          {TABS.map((tab, index) => (
            <button
              key={tab}
              onClick={() => setActiveTab(index)}
              className={` px-5 py-1 text-sm font-medium transition
      ${index !== 0 ? "border-l-2 border-black" : ""}
      ${
        activeTab === index
          ? "bg-[#002060] text-white"
          : "bg-[#66FFFF] text-black"
      }
    `}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        <div>
          {activeTab === 0 && (
            <>
              <PropertyDetails
                form={form}
                handleChange={handleChange}
                setCertificate={setCertificate}
                existingCertificate={existingCertificate}
              />
              <AmenitiesManager
                amenities={amenities}
                setAmenities={setAmenities}
              />
            </>
          )}

          {activeTab === 1 && (
            <AddressManager
              form={form}
              handleChange={handleChange}
              supplierId={supplierId}
            />
          )}

          {activeTab === 2 && (
            <PricingManager
              rooms={rooms}
              setRooms={setRooms}
              pricingData={pricingData}
              setPricingData={setPricingData}
            />
          )}

          {activeTab === 3 && (
            <StaffManager staff={staff} setStaff={setStaff} />
          )}

          {activeTab === 4 && <QAManager faqs={faqs} setFaqs={setFaqs} />}

          {activeTab === 5 && (
            <BookingPoliciesManager
              policies={policies}
              setPolicies={setPolicies}
            />
          )}

          {activeTab === 6 && (
            <BankDetailsManager
              bankDetails={bankDetails}
              setBankDetails={setBankDetails}
            />
          )}

          {activeTab === 7 && (
      <MediaManager
  images={images}
  setImages={setImages}

  videos={videos}
  setVideos={setVideos}

  existingImages={existingImages}
  setExistingImages={setExistingImages}

  existingVideos={existingVideos}
  setExistingVideos={setExistingVideos}

  videoLinks={videoLinks}
  setVideoLinks={setVideoLinks}

  deletedVideoIds={deletedVideoIds}
  setDeletedVideoIds={setDeletedVideoIds}

  deletedImageIds={deletedImageIds}
  setDeletedImageIds={setDeletedImageIds}

  coverIndex={coverIndex}
  setCoverIndex={setCoverIndex}
/>
          )}

          {activeTab === 8 && (
            <AnnualChargesManager
              charges={annualCharges}
              setCharges={setAnnualCharges}
            />
          )}
        </div>
        {/* BUTTONS */}
        {!isViewMode && (
          <div className="mt-10 flex justify-between">
            {activeTab > 0 && (
              <Button
                onClick={prevTab}
                className="bg-[#FF0000] hover:bg-red-600 text-white px-6 py-2 font-semibold"
              >
                ← Previous
              </Button>
            )}
            <div className="flex gap-3">
              {/* SAVE ONLY */}
              <Button
                onClick={saveDraft}
                className="bg-[#FF0000] hover:bg-red-600 text-white px-6 py-2 font-semibold"
              >
                Save as Draft
              </Button>

              {/* SAVE AND CONTINUE */}
              {activeTab < TABS.length - 1 && (
                <Button
                  onClick={saveAndContinue}
                  className="bg-[#FF0000] hover:bg-red-600 text-white px-6 py-2 font-semibold"
                >
                  Save & Continue →
                </Button>
              )}
              {/* FINAL SUBMIT */}
              {activeTab === TABS.length - 1 && !isViewMode && (
                <Button onClick={submitProperty} disabled={submitting}>
                  {submitting
                    ? isEditMode
                      ? "Updating..."
                      : "Submitting..."
                    : isEditMode
                      ? "Update Property"
                      : "Submit All"}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
