

import { useEffect, useState } from "react";

type Room = {
  type: string;
  rooms: string;
  single: string;
  cpai: string;
  mapai: string;
  apai: string;
  extraAdult: string;
  childBed: string;
  childNoBed: string;
};

type PricingManagerProps = {
  rooms: any[];
  setRooms: React.Dispatch<React.SetStateAction<any[]>>;
  pricingData: any;
  setPricingData: React.Dispatch<React.SetStateAction<any>>;
};

const TABS = [
  "Normal Rate",
  "Public Holiday",
  "Festival Rates",
  "Banquet Rate",
];

const emptyRoom: Room = {
  type: "",
  rooms: "",
  single: "",
  cpai: "",
  mapai: "",
  apai: "",
  extraAdult: "",
  childBed: "",
  childNoBed: "",
};

const getDefaultPricing = () => ({
  0: {
    rooms: [{ ...emptyRoom }],
    pricingData: {
  validFrom: "",
  validTo: "",
check_in_time: "",
    check_out_time: "",
    is_24hr_checkin: false,
  meals: {
    lunchAdult: "",
    lunchChild: "",
    dinnerAdult: "",
    dinnerChild: "",
  },
},
  },
  1: {
    rooms: [{ ...emptyRoom }],
   pricingData: {
  validFrom: "",
  validTo: "",
check_in_time: "",
    check_out_time: "",
    is_24hr_checkin: false,
  meals: {
    lunchAdult: "",
    lunchChild: "",
    dinnerAdult: "",
    dinnerChild: "",
  },
},
  },
  2: {
    rooms: [{ ...emptyRoom }],
    pricingData: {
  validFrom: "",
  validTo: "",
check_in_time: "",
    check_out_time: "",
    is_24hr_checkin: false,
  meals: {
    lunchAdult: "",
    lunchChild: "",
    dinnerAdult: "",
    dinnerChild: "",
  },
},
  },
  3: {
    rooms: [{ ...emptyRoom }],
    pricingData: {
  validFrom: "",
  validTo: "",
check_in_time: "",
    check_out_time: "",
    is_24hr_checkin: false,
  meals: {
    lunchAdult: "",
    lunchChild: "",
    dinnerAdult: "",
    dinnerChild: "",
  },
},
  },
});

const PricingManager = ({
  rooms,
  setRooms,
  pricingData,
  setPricingData,
}: PricingManagerProps) => {
  const [activeTab, setActiveTab] = useState(0);

  const [allPricing, setAllPricing] = useState<any>(() => {
    const defaults: any = getDefaultPricing();

    if (Array.isArray(rooms) && rooms.length > 0) {
rooms.forEach((item: any) => {

  let rateType: number;

  if (typeof item.rate_type === "string") {

    const rateTypeMap: any = {
      weekday: 0,
      public_holiday: 1,
      festival: 2,
      banquet: 3,
    };

    rateType = rateTypeMap[item.rate_type];

  } else {

    rateType = Number(item.rate_type ?? 0);

  }

  if (
    rateType === undefined ||
    rateType === null ||
    isNaN(rateType)
  ) {
    console.error(
      "INVALID RATE TYPE",
      item.rate_type,
      item
    );
    return;
  }

  defaults[rateType] = {
    ...defaults[rateType],

    rooms:
      Array.isArray(item.rooms) &&
      item.rooms.length > 0
        ? item.rooms
        : [{ ...emptyRoom }],

    pricingData: {
      ...defaults[rateType].pricingData,

      validFrom: item.validFrom || "",
      validTo: item.validTo || "",

      check_in_time:
        item.check_in_time || "",

      check_out_time:
        item.check_out_time || "",

      is_24hr_checkin:
        item.is_24hr_checkin || false,

      meals:
        item.meals || {
          lunchAdult: "",
          lunchChild: "",
          dinnerAdult: "",
          dinnerChild: "",
        },
    },
  };
});
    }

    return defaults;
  });

  const current = allPricing[activeTab];

  const fields: { label: string; key: keyof Room }[] = [
    { label: "Room Category", key: "type" },
    { label: "Rooms", key: "rooms" },
    { label: "Single", key: "single" },
    { label: "CPAI", key: "cpai" },
    { label: "MAPAI", key: "mapai" },
    { label: "APAI", key: "apai" },
    { label: "Ex Adult", key: "extraAdult" },
    { label: "Chd With Bed", key: "childBed" },
    { label: "Chd No Bed", key: "childNoBed" },
  ];

const addRow = () => {

  setAllPricing((prev:any) => {

    const updated = { ...prev };

    if (activeTab === 0) {

      [0,1,2,3].forEach(tab => {

        updated[tab] = {
          ...updated[tab],
          rooms: [
            ...updated[tab].rooms,
            { ...emptyRoom }
          ]
        };

      });

    } else {

      updated[activeTab] = {
        ...updated[activeTab],
        rooms: [
          ...updated[activeTab].rooms,
          { ...emptyRoom }
        ]
      };

    }

    return updated;

  });

};

const deleteRow = () => {

  setAllPricing((prev:any) => {

    const updated = { ...prev };

    if (activeTab === 0) {

     [0,1,2,3].forEach(tab => {

        const oldRooms = updated[tab].rooms;

        updated[tab] = {
          ...updated[tab],
          rooms:
            oldRooms.length > 1
              ? oldRooms.slice(0,-1)
              : [{ ...emptyRoom }]
        };

      });

    } else {

      const oldRooms = updated[activeTab].rooms;

      updated[activeTab] = {
        ...updated[activeTab],
        rooms:
          oldRooms.length > 1
            ? oldRooms.slice(0,-1)
            : [{ ...emptyRoom }]
      };

    }

    return updated;

  });

};

  const updateRoom = (index: number, key: keyof Room, value: string) => {
    setAllPricing((prev: any) => {
      const updated = { ...prev };

      // UPDATE CURRENT TAB
      const updatedRooms = [...updated[activeTab].rooms];

      updatedRooms[index] = {
        ...updatedRooms[index],
        [key]: value,
      };

      updated[activeTab].rooms = updatedRooms;

      // =========================
      // AUTO COPY NORMAL RATE
      // =========================

      // ONLY FROM NORMAL RATE TAB
      if (activeTab === 0 && key === "type") {

  [1, 2].forEach((tabIndex) => {

    const copiedRooms = updatedRooms.map((room: Room) => ({

      type: room.type,

      rooms: "",

      single: "",
      cpai: "",
      mapai: "",
      apai: "",

      extraAdult: "",
      childBed: "",
      childNoBed: ""

    }));

    updated[tabIndex] = {
      ...updated[tabIndex],
      rooms: copiedRooms
    };

  });

}

      return updated;
    });
  };

  const updatePricing = (
  key: "validFrom" | "validTo",
  value: string
) => {

  setAllPricing((prev:any) => {

    const updated = { ...prev };

    updated[activeTab] = {
      ...updated[activeTab],
      pricingData: {
        ...updated[activeTab].pricingData,
        [key]: value,
      },
    };


    return updated;

  });

};

 const updateMeal = (key: string, value: string) => {

  setAllPricing((prev:any) => {

    const updated = { ...prev };

    updated[activeTab] = {
      ...updated[activeTab],
      pricingData: {
        ...updated[activeTab].pricingData,

        meals: {
          ...updated[activeTab].pricingData.meals,
          [key]: value
        }
      }
    };

    return updated;

  });

};

  const updateCheckin = (key: string, value: string | boolean) => {

  setAllPricing((prev:any) => {

    const updated = { ...prev };

    updated[activeTab] = {
      ...updated[activeTab],
      pricingData: {
        ...updated[activeTab].pricingData,
        [key]: value,
      },
    };

    return updated;

  });

};

 useEffect(() => {
  const formatted = Object.keys(allPricing).map((key) => ({
    rate_type: Number(key),

    rooms: allPricing[Number(key)].rooms,

    validFrom:
      allPricing[Number(key)].pricingData.validFrom,

    validTo:
      allPricing[Number(key)].pricingData.validTo,

    meals:
      allPricing[Number(key)].pricingData.meals,

    check_in_time:
      allPricing[Number(key)].pricingData.check_in_time,

    check_out_time:
      allPricing[Number(key)].pricingData.check_out_time,

    is_24hr_checkin:
      allPricing[Number(key)].pricingData.is_24hr_checkin,
  }));

  setRooms(formatted);

  // NORMAL RATE TAB DATA
  setPricingData({
    validFrom:
      allPricing[0].pricingData.validFrom,

    validTo:
      allPricing[0].pricingData.validTo,

    meals:
      allPricing[0].pricingData.meals,

    check_in_time:
      allPricing[0].pricingData.check_in_time,

    check_out_time:
      allPricing[0].pricingData.check_out_time,

    is_24hr_checkin:
      allPricing[0].pricingData.is_24hr_checkin,
  });

}, [allPricing]);

  return (
    <div>
      <div className="bg-[#0c2d67] text-white text-center py-1 px-6 rounded-md font-semibold mb-2">
        Room Rates
      </div>

      <div className="flex gap-3 mb-4">
        {TABS.map((tab, index) => (
          <div
            key={tab}
            className="border-2 border-black bg-[#cfe3f5] p-[4px] w-[260px]"
          >
            <button
              type="button"
              onClick={() => setActiveTab(index)}
              className={`w-full py-2 text-sm font-semibold bg-[#123e6b] text-white ${
                activeTab === index ? "" : "opacity-70"
              }`}
            >
              {tab}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#66FFFF] p-4 rounded-xl border border-black">
        <div className="bg-white p-4 rounded-xl">
          <div className="mb-3 font-semibold text-blue-900">
            {TABS[activeTab]}
          </div>

          <div className="flex items-center gap-2 mb-3 w-fit">
            <div className="bg-orange-600 px-4 py-2 text-white border border-black">
              Valid From
            </div>

            <input
              className="bg-[#e6c0b8] border border-black px-2 py-2 w-[145px]"
              type="date"
              value={current?.pricingData?.validFrom || ""}
              onChange={(e) => updatePricing("validFrom", e.target.value)}
            />

            <div className="bg-orange-600 px-4 py-2 text-white border border-black">
              Valid Till
            </div>

            <input
              className="bg-[#e6c0b8] border border-black px-2 py-2 w-[141px]"
              type="date"
              value={current?.pricingData?.validTo || ""}
              onChange={(e) => updatePricing("validTo", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-[2fr_0.7fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] bg-[#0c2d67] text-white text-center text-sm font-semibold">
            {fields.map((item) => (
              <div key={item.key} className="p-2 border border-white">
                {item.label}
              </div>
            ))}
          </div>

          {current.rooms.map((room: Room, index: number) => (
            <div
              key={index}
              className="grid grid-cols-[2fr_0.7fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] bg-[#66FFFF]"
            >
              {fields.map((field) => (
                <div key={field.key} className="p-2 border border-white">
                  <input
                    className="w-full h-full text-center border border-black rounded-[5px] bg-white outline-none"
                    value={room[field.key] || ""}
                    onChange={(e) =>
                      updateRoom(index, field.key, e.target.value)
                    }
                  />
                </div>
              ))}
            </div>
          ))}

          <div className="grid grid-cols-8">
            <div className="col-span-6"></div>

            <div className="col-span-2 flex justify-end">
              <button
                type="button"
                onClick={addRow}
                className="border border-black bg-[#FF0000] text-white px-2 py-1"
              >
                Add
              </button>

              <button
                type="button"
                onClick={deleteRow}
                className="border border-black bg-[#FFFF00] px-2 py-1 -ml-[1px]"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="flex mt-3 items-start gap-1 text-sm w-full">
            <div className="flex flex-col gap-[2px] w-[180px]">
              {["Meals", "Extra Lunch", "Extra Dinner"].map((item) => (
                <div
                  key={item}
                  className="bg-[#041e56] text-white p-2 text-center border h-10 flex items-center justify-center"
                >
                  {item}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-[2px] w-[100px] ml-1">
              <div className="bg-[#041e56] text-white h-10 flex items-center justify-center border">
                Adult
              </div>

              <div className="h-10 p-2 border bg-[#66ffff]">
                <input
                  value={
                      current?.pricingData?.meals?.lunchAdult || ""
                    }
                  onChange={(e) => updateMeal("lunchAdult", e.target.value)}
                  className="w-full h-full text-center border border-black rounded-[5px] bg-white"
                />
              </div>

              <div className="h-10 p-2 border bg-[#66ffff]">
                <input                 
                                    value={
                    current?.pricingData?.meals?.dinnerAdult || ""
                  }
                  onChange={(e) => updateMeal("dinnerAdult", e.target.value)}
                  className="w-full h-full text-center border border-black rounded-[5px] bg-white"
                />
              </div>
            </div>

            <div className="flex flex-col gap-[2px] w-[100px] ml-1">
              <div className="bg-[#041e56] text-white h-10 flex items-center justify-center border">
                Child
              </div>

              <div className="h-10 p-2 border bg-[#66ffff]">
                <input
                 
                   value={
                    current?.pricingData?.meals?.lunchChild || ""
                  }
                  onChange={(e) => updateMeal("lunchChild", e.target.value)}
                  className="w-full h-full text-center border border-black rounded-[5px] bg-white"
                />
              </div>

              <div className="h-10 p-2 border bg-[#66ffff]">
                <input
                 
                   value={
                    current?.pricingData?.meals?.dinnerChild || ""
                  }
                  onChange={(e) => updateMeal("dinnerChild", e.target.value)}
                  className="w-full h-full text-center border border-black rounded-[5px] bg-white"
                />
              </div>
            </div>

            <div className="flex flex-col gap-[2px] ml-2 w-[350px]">
              <div className="bg-[#041e56] text-white h-10 flex items-center justify-center border">
                24 Check in
              </div>

              <div className="flex gap-2 border p-2 h-10 bg-[#66ffff]">
                <label className="flex items-center gap-1 border px-2 flex-1 bg-[#ffeef0]">
                 <input
  type="checkbox"
 checked={current?.pricingData?.is_24hr_checkin || false}
  onChange={() =>
    updateCheckin("is_24hr_checkin", true)
  }
/>
                  Applicable
                </label>

                <label className="flex items-center gap-1 border px-2 flex-1 bg-[#ffeef0]">
                 <input
  type="checkbox"
  checked={!current?.pricingData?.is_24hr_checkin}
  onChange={() =>
    updateCheckin("is_24hr_checkin", false)
  }
/>
                  Not Applicable
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-[2px] ml-2 w-[420px]">
              <div className="bg-[#041e56] text-white h-10 flex items-center justify-center border">
                Check in / Check out
              </div>

              <div className="grid grid-cols-4 h-10">
                <div className="bg-[#041e56] text-white flex items-center justify-center border">
                  Check in
                </div>

                <div className="h-10 p-2 border bg-[#66ffff]">
                  <input
                    value={current?.pricingData?.check_in_time || ""}
                    onChange={(e) =>
                      updateCheckin("check_in_time", e.target.value)
                    }
                    className="w-full h-full text-center border border-black rounded-[5px] bg-white outline-none"
                  />
                </div>

                <div className="bg-[#041e56] text-white flex items-center justify-center border">
                  Check out
                </div>

                <div className="h-10 p-2 border bg-[#66ffff]">
                  <input
                    value={current?.pricingData?.check_out_time || ""}
                    onChange={(e) =>
                      updateCheckin("check_out_time", e.target.value)
                    }
                    className="w-full h-full text-center border border-black rounded-[5px] bg-white outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingManager;
