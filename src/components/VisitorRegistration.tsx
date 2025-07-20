import React, { useState, useEffect, useMemo } from "react";
import { CountryDefinition, ShiftData } from "../types.ts";
import DashboardCard from "./DashboardCard";
import { FiPlusCircle, FiMinusCircle, FiTrash2 } from "react-icons/fi";
import * as Flags from "country-flag-icons/react/3x2";

// A comprehensive map for country flags based on their English names.
const countryNameToCodeMap: Record<string, keyof typeof Flags> = {
  الصومال: "SO",
  "Ascension Island": "AC",
  Andorra: "AD",
  "United Arab Emirates": "AE",
  Afghanistan: "AF",
  "Antigua and Barbuda": "AG",
  Anguilla: "AI",
  Albania: "AL",
  Armenia: "AM",
  Angola: "AO",
  Antarctica: "AQ",
  Argentina: "AR",
  "American Samoa": "AS",
  Austria: "AT",
  Australia: "AU",
  Aruba: "AW",
  "Åland Islands": "AX",
  Azerbaijan: "AZ",
  "Bosnia and Herzegovina": "BA",
  Barbados: "BB",
  Bangladesh: "BD",
  Belgium: "BE",
  "Burkina Faso": "BF",
  Bulgaria: "BG",
  Bahrain: "BH",
  Burundi: "BI",
  Benin: "BJ",
  "Saint Barthélemy": "BL",
  Bermuda: "BM",
  "Brunei Darussalam": "BN",
  Brunei: "BN",
  Bolivia: "BO",
  "Bonaire, Sint Eustatius and Saba": "BQ",
  Brazil: "BR",
  Bahamas: "BS",
  Bhutan: "BT",
  "Bouvet Island": "BV",
  Botswana: "BW",
  Belarus: "BY",
  Belize: "BZ",
  Canada: "CA",
  "Cocos (Keeling) Islands": "CC",
  "Congo, Democratic Republic of the": "CD",
  "DR Congo": "CD",
  "Central African Republic": "CF",
  Congo: "CG",
  Switzerland: "CH",
  "Côte d'Ivoire": "CI",
  "Ivory Coast": "CI",
  "Cook Islands": "CK",
  Chile: "CL",
  Cameroon: "CM",
  China: "CN",
  Colombia: "CO",
  "Costa Rica": "CR",
  Cuba: "CU",
  "Cabo Verde": "CV",
  "Cape Verde": "CV",
  Curaçao: "CW",
  "Christmas Island": "CX",
  Cyprus: "CY",
  Czechia: "CZ",
  "Czech Republic": "CZ",
  Germany: "DE",
  Djibouti: "DJ",
  Denmark: "DK",
  Dominica: "DM",
  "Dominican Republic": "DO",
  Algeria: "DZ",
  Ecuador: "EC",
  Estonia: "EE",
  Egypt: "EG",
  "Western Sahara": "EH",
  Eritrea: "ER",
  Spain: "ES",
  Ethiopia: "ET",
  "European Union": "EU",
  Finland: "FI",
  Fiji: "FJ",
  "Falkland Islands (Malvinas)": "FK",
  "Falkland Islands": "FK",
  "Micronesia, Federated States of": "FM",
  Micronesia: "FM",
  "Faroe Islands": "FO",
  France: "FR",
  Gabon: "GA",
  "United Kingdom": "GB",
  UK: "GB",
  Grenada: "GD",
  Georgia: "GE",
  "French Guiana": "GF",
  Guernsey: "GG",
  Ghana: "GH",
  Gibraltar: "GI",
  Greenland: "GL",
  Gambia: "GM",
  Guinea: "GN",
  Guadeloupe: "GP",
  "Equatorial Guinea": "GQ",
  Greece: "GR",
  "South Georgia and the South Sandwich Islands": "GS",
  Guatemala: "GT",
  Guam: "GU",
  "Guinea-Bissau": "GW",
  Guyana: "GY",
  "Hong Kong": "HK",
  "Heard Island and McDonald Islands": "HM",
  Honduras: "HN",
  Croatia: "HR",
  Haiti: "HT",
  Hungary: "HU",
  "Canary Islands": "IC",
  Indonesia: "ID",
  Ireland: "IE",
  Israel: "IL",
  "Isle of Man": "IM",
  India: "IN",
  "British Indian Ocean Territory": "IO",
  Iraq: "IQ",
  "Iran, Islamic Republic of": "IR",
  Iran: "IR",
  Iceland: "IS",
  Italy: "IT",
  Jersey: "JE",
  Jamaica: "JM",
  Jordan: "JO",
  Japan: "JP",
  Kenya: "KE",
  Kyrgyzstan: "KG",
  Cambodia: "KH",
  Kiribati: "KI",
  Comoros: "KM",
  "Saint Kitts and Nevis": "KN",
  "Korea, Democratic People's Republic of": "KP",
  "North Korea": "KP",
  "Korea, Republic of": "KR",
  "South Korea": "KR",
  Kuwait: "KW",
  "Cayman Islands": "KY",
  Kazakhstan: "KZ",
  "Lao People's Democratic Republic": "LA",
  Laos: "LA",
  Lebanon: "LB",
  "Saint Lucia": "LC",
  Liechtenstein: "LI",
  "Sri Lanka": "LK",
  Liberia: "LR",
  Lesotho: "LS",
  Lithuania: "LT",
  Luxembourg: "LU",
  Latvia: "LV",
  Libya: "LY",
  Morocco: "MA",
  Monaco: "MC",
  "Moldova, Republic of": "MD",
  Moldova: "MD",
  Montenegro: "ME",
  "Saint Martin (French part)": "MF",
  Madagascar: "MG",
  "Marshall Islands": "MH",
  "North Macedonia": "MK",
  Mali: "ML",
  Myanmar: "MM",
  Burma: "MM",
  Mongolia: "MN",
  Macao: "MO",
  "Northern Mariana Islands": "MP",
  Martinique: "MQ",
  Mauritania: "MR",
  Montserrat: "MS",
  Malta: "MT",
  Mauritius: "MU",
  Maldives: "MV",
  Malawi: "MW",
  Mexico: "MX",
  Malaysia: "MY",
  Mozambique: "MZ",
  Namibia: "NA",
  "New Caledonia": "NC",
  Niger: "NE",
  "Norfolk Island": "NF",
  Nigeria: "NG",
  Nicaragua: "NI",
  Netherlands: "NL",
  Norway: "NO",
  Nepal: "NP",
  Nauru: "NR",
  Niue: "NU",
  "New Zealand": "NZ",
  Oman: "OM",
  Panama: "PA",
  Peru: "PE",
  "French Polynesia": "PF",
  "Papua New Guinea": "PG",
  Philippines: "PH",
  Pakistan: "PK",
  Poland: "PL",
  "Saint Pierre and Miquelon": "PM",
  Pitcairn: "PN",
  "Puerto Rico": "PR",
  "Palestine, State of": "PS",
  Palestine: "PS",
  Portugal: "PT",
  Palau: "PW",
  Paraguay: "PY",
  Qatar: "QA",
  Réunion: "RE",
  Romania: "RO",
  Serbia: "RS",
  "Russian Federation": "RU",
  Russia: "RU",
  Rwanda: "RW",
  "Saudi Arabia": "SA",
  "Solomon Islands": "SB",
  Seychelles: "SC",
  Sudan: "SD",
  Sweden: "SE",
  Singapore: "SG",
  "Saint Helena, Ascension and Tristan da Cunha": "SH",
  "Saint Helena": "SH",
  Slovenia: "SI",
  "Svalbard and Jan Mayen": "SJ",
  Slovakia: "SK",
  "Sierra Leone": "SL",
  "San Marino": "SM",
  Senegal: "SN",
  Somalia: "SO",
  Suriname: "SR",
  "South Sudan": "SS",
  "Sao Tome and Principe": "ST",
  "El Salvador": "SV",
  "Sint Maarten (Dutch part)": "SX",
  "Sint Maarten": "SX",
  "Syrian Arab Republic": "SY",
  Syria: "SY",
  Eswatini: "SZ",
  Swaziland: "SZ",
  "Tristan da Cunha": "TA",
  "Turks and Caicos Islands": "TC",
  Chad: "TD",
  "French Southern Territories": "TF",
  Togo: "TG",
  Thailand: "TH",
  Tajikistan: "TJ",
  Tokelau: "TK",
  "Timor-Leste": "TL",
  Turkmenistan: "TM",
  Tunisia: "TN",
  Tonga: "TO",
  Turkey: "TR",
  "Trinidad and Tobago": "TT",
  Tuvalu: "TV",
  "Taiwan, Province of China": "TW",
  Taiwan: "TW",
  "Tanzania, United Republic of": "TZ",
  Tanzania: "TZ",
  Ukraine: "UA",
  Uganda: "UG",
  "United States Minor Outlying Islands": "UM",
  "United States": "US",
  USA: "US",
  Uruguay: "UY",
  Uzbekistan: "UZ",
  "Holy See (Vatican City State)": "VA",
  "Vatican City": "VA",
  "Saint Vincent and the Grenadines": "VC",
  "Venezuela, Bolivarian Republic of": "VE",
  Venezuela: "VE",
  "Virgin Islands, British": "VG",
  "British Virgin Islands": "VG",
  "Virgin Islands, U.S.": "VI",
  "U.S. Virgin Islands": "VI",
  "Viet Nam": "VN",
  Vietnam: "VN",
  Vanuatu: "VU",
  "Wallis and Futuna": "WF",
  Samoa: "WS",
  Kosovo: "XK",
  Yemen: "YE",
  Mayotte: "YT",
  "South Africa": "ZA",
  Zambia: "ZM",
  Zimbabwe: "ZW",
};

interface VisitorRegistrationProps {
  shiftData: ShiftData;
  allCountries: CountryDefinition[];
  onAddOrUpdateCountry: (name: string, visitors: number) => void;
  onDeleteCountry: (index: number) => void;
  onUpdateVisitors: (
    index: number,
    op: "increment" | "decrement" | "set",
    value?: number
  ) => void;
  onShowAddCountryModal: (searchedName?: string) => void;
  showNotification: (
    message: string,
    type?: "success" | "error" | "info"
  ) => void;
}

const VisitorRegistration: React.FC<VisitorRegistrationProps> = ({
  shiftData,
  allCountries,
  onAddOrUpdateCountry,
  onDeleteCountry,
  onUpdateVisitors,
  onShowAddCountryModal,
  showNotification,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [visitorCount, setVisitorCount] = useState<number | "">("");
  const [searchResults, setSearchResults] = useState<CountryDefinition[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // State for inline editing
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState<string>("");

  useEffect(() => {
    if (searchTerm) {
      setSearchResults(
        allCountries.filter(
          (c) =>
            c.arabicName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.englishName.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, allCountries]);

  const getCountryFlag = (
    arabicName: string,
    allCountriesList: CountryDefinition[]
  ): React.ReactElement | null => {
    const countryDef = allCountriesList.find(
      (c) => c.arabicName === arabicName
    );
    if (!countryDef) return null;

    const countryCode =
      countryNameToCodeMap[countryDef.englishName] ||
      countryNameToCodeMap[arabicName];
    if (!countryCode) return null;

    const FlagComponent = Flags[countryCode];
    return FlagComponent ? (
      <FlagComponent className="w-6 h-4 rounded-sm flex-shrink-0" />
    ) : null;
  };

  const handleAdd = () => {
    if (!searchTerm || !visitorCount || visitorCount <= 0) {
      showNotification("الرجاء اختيار دولة وإدخال عدد زوار صالح.", "error");
      return;
    }
    if (!allCountries.some((c) => c.arabicName === searchTerm)) {
      showNotification(
        `الدولة "${searchTerm}" غير موجودة. يمكنك إضافتها من خلال البحث.`,
        "error"
      );
      return;
    }
    onAddOrUpdateCountry(searchTerm, visitorCount);
    setSearchTerm("");
    setVisitorCount("");
  };

  const totalVisitors = useMemo(
    () => (shiftData.countries || []).reduce((sum, c) => sum + c.visitors, 0),
    [shiftData.countries]
  );

  // --- Inline Editing Handlers ---
  const handleStartEditing = (index: number, currentValue: number) => {
    setEditingIndex(index);
    setEditingValue(String(currentValue));
  };

  const handleFinishEditing = () => {
    if (editingIndex !== null) {
      const newValue = parseInt(editingValue, 10);
      if (!isNaN(newValue)) {
        onUpdateVisitors(editingIndex, "set", newValue);
      }
      setEditingIndex(null);
    }
  };

  const handleCancelEditing = () => {
    setEditingIndex(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleFinishEditing();
    } else if (e.key === "Escape") {
      handleCancelEditing();
    }
  };

  return (
    <DashboardCard title="تسجيل الزوار حسب الدولة" className="mb-6">
      {/* Form */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 items-start">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder="ابحث عن دولة (عربي أو انجليزي)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)} // Delay to allow click on results
            className="w-full p-3 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
          />
          {isSearchFocused && searchTerm && (
            <div className="absolute top-full left-0 right-0 bg-light-card dark:bg-dark-card border border-border rounded-b-lg z-10 max-h-60 overflow-y-auto shadow-lg">
              {searchResults.map((c) => (
                <div
                  key={c.id}
                  className="p-3 hover:bg-primary/20 cursor-pointer"
                  onMouseDown={() => {
                    setSearchTerm(c.arabicName);
                    setSearchResults([]);
                  }}
                >
                  {c.arabicName} ({c.englishName})
                </div>
              ))}
              {searchResults.length === 0 && (
                <div
                  className="p-3 text-center cursor-pointer text-primary hover:underline"
                  onMouseDown={() => onShowAddCountryModal(searchTerm)}
                >
                  الدولة "<strong>{searchTerm}</strong>" غير موجودة.{" "}
                  <strong>هل تريد إضافتها؟</strong>
                </div>
              )}
            </div>
          )}
        </div>
        <input
          type="number"
          placeholder="العدد"
          value={visitorCount}
          onChange={(e) =>
            setVisitorCount(
              e.target.value === "" ? "" : parseInt(e.target.value)
            )
          }
          min="1"
          className="p-3 w-full md:w-28 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
        />
        <button
          onClick={handleAdd}
          className="w-full md:w-auto px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors"
        >
          إضافة
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="border-b-2 border-border">
            <tr>
              <th className="p-3 font-semibold">الدولة</th>
              <th className="p-3 font-semibold text-center whitespace-nowrap">
                عدد الزوار
              </th>
              <th className="p-3 font-semibold text-right">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {shiftData.countries.map((country, index) => (
              <tr
                key={index}
                className="border-b border-border hover:bg-primary/5"
              >
                <td className="p-3 align-middle text-lg">
                  <div className="flex items-center gap-4">
                    {getCountryFlag(country.name, allCountries)}
                    <span>{country.name}</span>
                  </div>
                </td>
                <td className="p-3 font-mono text-lg align-middle text-center">
                  {editingIndex === index ? (
                    <input
                      type="number"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onBlur={handleFinishEditing}
                      onKeyDown={handleKeyDown}
                      autoFocus
                      className="w-24 text-center p-1 rounded-md bg-light-bg dark:bg-dark-bg border-2 border-primary text-lg"
                    />
                  ) : (
                    <span
                      className="cursor-pointer p-2 hover:bg-primary/20 rounded-md transition-colors"
                      onClick={() =>
                        handleStartEditing(index, country.visitors)
                      }
                      title="اضغط للتعديل"
                    >
                      {country.visitors}
                    </span>
                  )}
                </td>
                <td className="p-3 text-right align-middle">
                  <div className="flex items-center justify-start gap-3">
                    <button
                      onClick={() => onUpdateVisitors(index, "increment")}
                      className="p-2 rounded-full text-success hover:bg-success/10 hover:scale-110 transition-all"
                      title="زيادة"
                      aria-label="Increase visitor count"
                    >
                      <FiPlusCircle className="w-7 h-7" strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => onUpdateVisitors(index, "decrement")}
                      className="p-2 rounded-full text-warning hover:bg-warning/10 hover:scale-110 transition-all"
                      title="نقصان"
                      aria-label="Decrease visitor count"
                    >
                      <FiMinusCircle className="w-7 h-7" strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => onDeleteCountry(index)}
                      className="p-2 rounded-full text-danger hover:bg-danger/10 hover:scale-110 transition-all"
                      title="حذف"
                      aria-label="Delete country"
                    >
                      <FiTrash2 className="w-7 h-7" strokeWidth={1.5} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold text-lg bg-gray-100 dark:bg-gray-800">
              <td className="p-3 rounded-r-lg align-middle">المجموع</td>
              <td className="p-3 font-mono align-middle text-center">
                {totalVisitors}
              </td>
              <td className="rounded-l-lg align-middle"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </DashboardCard>
  );
};

export default React.memo(VisitorRegistration);
