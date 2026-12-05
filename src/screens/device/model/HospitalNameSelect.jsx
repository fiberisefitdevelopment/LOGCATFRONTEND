import React, { useMemo, useRef, useState } from "react";
import Style from "../../../css/EditDetailsModal.module.css";

export default function HospitalNameSelect({
  value,
  onChange,
  hospitals = [],
  placeholder = "Search hospital name",
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const list = Array.isArray(hospitals) ? hospitals : [];

  const matches = useMemo(() => {
    const query = String(value || "").trim().toLowerCase();
    const filtered = query
      ? list.filter((item) =>
          String(item?.Hospital_Name || "").toLowerCase().includes(query)
        )
      : list;
    return filtered.slice(0, 80);
  }, [list, value]);

  return (
    <div className={Style.regSuggest} ref={wrapRef}>
      <input
        className={Style.regInput}
        type="text"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onBlur={() => {
          setTimeout(() => setOpen(false), 150);
        }}
      />
      {open ? (
        <ul className={Style.regSuggestList} role="listbox">
          {matches.length === 0 ? (
            <li className={Style.regSuggestEmpty}>No matching hospital</li>
          ) : (
            matches.map((hospital) => (
              <li key={hospital._id || hospital.Hospital_Name}>
                <button
                  type="button"
                  className={Style.regSuggestItem}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(hospital.Hospital_Name);
                    setOpen(false);
                  }}
                >
                  {hospital.Hospital_Name}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
