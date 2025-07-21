import React, { useState, useEffect, useMemo } from "react";
import type { CountryDefinition, ShiftData } from "../types/types.ts";
import DashboardCard from "./DashboardCard.tsx";
import { FiPlusCircle, FiMinusCircle, FiTrash2 } from "react-icons/fi";

// A comprehensive map for country flags based on their English names.
const countryNameToCodeMap: Record<string, string> = {
  Afghanistan: "af",
  "Aland Islands": "ax",
  Albania: "al",
  Algeria: "dz",
  "American Samoa": "as",
  Andorra: "ad",
  Angola: "ao",
  Anguilla: "ai",
  Antarctica: "aq",
  "Antigua and Barbuda": "ag",
  Argentina: "ar",
  Armenia: "am",
  Aruba: "aw",
  Australia: "au",
  Austria: "at",
  Azerbaijan: "az",
  Bahamas: "bs",
  Bahrain: "bh",
  Bangladesh: "bd",
  Barbados: "bb",
  Belarus: "by",
  Belgium: "be",
  Belize: "bz",
  Benin: "bj",
  Bermuda: "bm",
  Bhutan: "bt",
  Bolivia: "bo",
  "Bonaire, Sint Eustatius and Saba": "bq",
  "Bosnia and Herzegovina": "ba",
  Botswana: "bw",
  "Bouvet Island": "bv",
  Brazil: "br",
  "British Indian Ocean Territory": "io",
  "Brunei Darussalam": "bn",
  Brunei: "bn",
  Bulgaria: "bg",
  "Burkina Faso": "bf",
  Burundi: "bi",
  "Cabo Verde": "cv",
  "Cape Verde": "cv",
  Cambodia: "kh",
  Cameroon: "cm",
  Canada: "ca",
  "Cayman Islands": "ky",
  "Central African Republic": "cf",
  Chad: "td",
  Chile: "cl",
  China: "cn",
  "Christmas Island": "cx",
  "Cocos (Keeling) Islands": "cc",
  Colombia: "co",
  Comoros: "km",
  Congo: "cg",
  "Republic of the Congo": "cg",
  "DR Congo": "cd",
  "Democratic Republic of the Congo": "cd",
  "Cook Islands": "ck",
  "Costa Rica": "cr",
  "Côte d'Ivoire": "ci",
  "Ivory Coast": "ci",
  Croatia: "hr",
  Cuba: "cu",
  Curaçao: "cw",
  Cyprus: "cy",
  "Czech Republic": "cz",
  Czechia: "cz",
  Denmark: "dk",
  Djibouti: "dj",
  Dominica: "dm",
  "Dominican Republic": "do",
  Ecuador: "ec",
  Egypt: "eg",
  "El Salvador": "sv",
  "Equatorial Guinea": "gq",
  Eritrea: "er",
  Estonia: "ee",
  Eswatini: "sz",
  Swaziland: "sz",
  Ethiopia: "et",
  "Falkland Islands": "fk",
  "Falkland Islands (Malvinas)": "fk",
  "Faroe Islands": "fo",
  Fiji: "fj",
  Finland: "fi",
  France: "fr",
  "French Guiana": "gf",
  "French Polynesia": "pf",
  "French Southern Territories": "tf",
  Gabon: "ga",
  Gambia: "gm",
  Georgia: "ge",
  Germany: "de",
  Ghana: "gh",
  Gibraltar: "gi",
  Greece: "gr",
  Greenland: "gl",
  Grenada: "gd",
  Guadeloupe: "gp",
  Guam: "gu",
  Guatemala: "gt",
  Guernsey: "gg",
  Guinea: "gn",
  "Guinea-Bissau": "gw",
  Guyana: "gy",
  Haiti: "ht",
  "Heard Island and McDonald Islands": "hm",
  "Holy See": "va",
  "Vatican City": "va",
  Honduras: "hn",
  "Hong Kong": "hk",
  Hungary: "hu",
  Iceland: "is",
  India: "in",
  Indonesia: "id",
  Iran: "ir",
  "Iran, Islamic Republic of": "ir",
  Iraq: "iq",
  Ireland: "ie",
  "Isle of Man": "im",
  Italy: "it",
  Jamaica: "jm",
  Japan: "jp",
  Jersey: "je",
  Jordan: "jo",
  Kazakhstan: "kz",
  Kenya: "ke",
  Kiribati: "ki",
  Kuwait: "kw",
  Kyrgyzstan: "kg",
  Laos: "la",
  "Lao People's Democratic Republic": "la",
  Latvia: "lv",
  Lebanon: "lb",
  Lesotho: "ls",
  Liberia: "lr",
  Libya: "ly",
  Liechtenstein: "li",
  Lithuania: "lt",
  Luxembourg: "lu",
  Macau: "mo",
  Madagascar: "mg",
  Malawi: "mw",
  Malaysia: "my",
  Maldives: "mv",
  Mali: "ml",
  Malta: "mt",
  "Marshall Islands": "mh",
  Martinique: "mq",
  Mauritania: "mr",
  Mauritius: "mu",
  Mayotte: "yt",
  Mexico: "mx",
  "Micronesia, Federated States of": "fm",
  Micronesia: "fm",
  Moldova: "md",
  "Moldova, Republic of": "md",
  Monaco: "mc",
  Mongolia: "mn",
  Montenegro: "me",
  Montserrat: "ms",
  Morocco: "ma",
  Mozambique: "mz",
  Myanmar: "mm",
  Burma: "mm",
  Namibia: "na",
  Nauru: "nr",
  Nepal: "np",
  Netherlands: "nl",
  "New Caledonia": "nc",
  "New Zealand": "nz",
  Nicaragua: "ni",
  Niger: "ne",
  Nigeria: "ng",
  Niue: "nu",
  "Norfolk Island": "nf",
  "North Korea": "kp",
  "Korea, Democratic People's Republic of": "kp",
  "North Macedonia": "mk",
  "Northern Mariana Islands": "mp",
  Norway: "no",
  Oman: "om",
  Pakistan: "pk",
  Palau: "pw",
  Palestine: "ps",
  "State of Palestine": "ps",
  Panama: "pa",
  "Papua New Guinea": "pg",
  Paraguay: "py",
  Peru: "pe",
  Philippines: "ph",
  Pitcairn: "pn",
  Poland: "pl",
  Portugal: "pt",
  "Puerto Rico": "pr",
  Qatar: "qa",
  Réunion: "re",
  Romania: "ro",
  Russia: "ru",
  "Russian Federation": "ru",
  Rwanda: "rw",
  "Saint Barthélemy": "bl",
  "Saint Helena, Ascension and Tristan da Cunha": "sh",
  "Saint Helena": "sh-hl",
  "Saint Kitts and Nevis": "kn",
  "Saint Lucia": "lc",
  "Saint Martin": "mf",
  "Saint Martin (French part)": "mf",
  "Saint Pierre and Miquelon": "pm",
  "Saint Vincent and the Grenadines": "vc",
  Samoa: "ws",
  "San Marino": "sm",
  "Sao Tome and Principe": "st",
  "Saudi Arabia": "sa",
  Senegal: "sn",
  Serbia: "rs",
  Seychelles: "sc",
  "Sierra Leone": "sl",
  Singapore: "sg",
  "Sint Maarten": "sx",
  "Sint Maarten (Dutch part)": "sx",
  Slovakia: "sk",
  Slovenia: "si",
  "Solomon Islands": "sb",
  Somalia: "so",
  الصومال: "so",
  "South Africa": "za",
  "South Georgia and the South Sandwich Islands": "gs",
  "South Korea": "kr",
  "Korea, Republic of": "kr",
  "South Sudan": "ss",
  Spain: "es",
  "Sri Lanka": "lk",
  Sudan: "sd",
  Suriname: "sr",
  "Svalbard and Jan Mayen": "sj",
  Sweden: "se",
  Switzerland: "ch",
  Syria: "sy",
  "Syrian Arab Republic": "sy",
  Taiwan: "tw",
  "Taiwan, Province of China": "tw",
  Tajikistan: "tj",
  Tanzania: "tz",
  "Tanzania, United Republic of": "tz",
  Thailand: "th",
  "Timor-Leste": "tl",
  Togo: "tg",
  Tokelau: "tk",
  Tonga: "to",
  "Trinidad and Tobago": "tt",
  Tunisia: "tn",
  Türkiye: "tr",
  Turkey: "tr",
  Turkmenistan: "tm",
  "Turks and Caicos Islands": "tc",
  Tuvalu: "tv",
  Uganda: "ug",
  Ukraine: "ua",
  "United Arab Emirates": "ae",
  "United Kingdom": "gb",
  UK: "gb",
  "United States": "us",
  USA: "us",
  "United States of America": "us",
  "United States Minor Outlying Islands": "um",
  Uruguay: "uy",
  Uzbekistan: "uz",
  Vanuatu: "vu",
  Venezuela: "ve",
  "Venezuela, Bolivarian Republic of": "ve",
  Vietnam: "vn",
  "Viet Nam": "vn",
  "Virgin Islands, British": "vg",
  "British Virgin Islands": "vg",
  "Virgin Islands, U.S.": "vi",
  "U.S. Virgin Islands": "vi",
  "Wallis and Futuna": "wf",
  "Western Sahara": "eh",
  Yemen: "ye",
  Zambia: "zm",
  Zimbabwe: "zw",
  // Other Flags
  "Ascension Island": "sh-ac",
  "Basque Country": "es-pv",
  "Canary Islands": "ic",
  Catalonia: "es-ct",
  "Ceuta & Melilla": "ea",
  "Clipperton Island": "cp",
  "Diego Garcia": "dg",
  England: "gb-eng",
  Europe: "eu",
  Galicia: "es-ga",
  Kosovo: "xk",
  "Northern Ireland": "gb-nir",
  Scotland: "gb-sct",
  "Tristan da Cunha": "sh-ta",
  "United Nations": "un",
  Unknown: "xx",
  Wales: "gb-wls",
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

    const countryCode = (
      countryNameToCodeMap[countryDef.englishName] ||
      countryNameToCodeMap[arabicName]
    )?.toLowerCase();
    if (!countryCode) return null;

    return (
      <span
        className={`fi fi-${countryCode} rounded-sm flex-shrink-0 w-6 h-4`}
      ></span>
    );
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
