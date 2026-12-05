import React, { memo } from "react";
import { Cursor, useTypewriter } from "react-simple-typewriter";
import styles from "../../css/Login.module.css";

function TypewriterComponent() {
  const [text] = useTypewriter({
    words: ["Doctor", "Professor", "Engineer", "Marketing"],
    loop: {},
    typeSpeed: 120,
    deleteSpeed: 80,
  });

  return (
    <p className={styles.formSubtitle}>
      Welcome back,{" "}
      <span className={styles.formSubtitleAccent}>{text}</span>
      <Cursor cursorStyle="|" />
    </p>
  );
}

export default memo(TypewriterComponent);
