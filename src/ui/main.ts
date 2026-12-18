//typescript
// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render

import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";

// CP5–CP6: import ฟังก์ชันที่ต้องใช้เพิ่ม
import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");

if (!(list instanceof HTMLUListElement))
  throw new Error("ไม่พบ <ul id=\"equipment-list\">");

if (!(summary instanceof HTMLParagraphElement))
  throw new Error("ไม่พบ <p id=\"summary\">");

if (!(message instanceof HTMLParagraphElement))
  throw new Error("ไม่พบ <p id=\"message\">");

// CP6: หา #add-form (HTMLFormElement) และ #new-name (HTMLInputElement) แบบเดียวกัน
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(form instanceof HTMLFormElement))
  throw new Error("ไม่พบ <form id=\"add-form\">");

if (!(input instanceof HTMLInputElement))
  throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (
  text: string,
  kind: "error" | "info" = "error"
): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  // แสดงจำนวนอุปกรณ์ทั้งหมดและจำนวนที่ว่าง
  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;

  // ล้างรายการเก่าก่อนแสดงรายการใหม่
  list.replaceChildren();

  // วนลูปแสดงอุปกรณ์ทีละรายการ
  for (const item of current) {

    // สร้าง li สำหรับอุปกรณ์แต่ละชิ้น
    const li = document.createElement("li");

    // สร้าง span สำหรับแสดงชื่อและสถานะอุปกรณ์
    const span = document.createElement("span");

    span.textContent = `${item.name} · ${
      item.borrowedBy ? item.borrowedBy + " ยืม" : "ว่าง"
    }`;

    // เพิ่มข้อความลงใน li
    li.append(span);

    // สร้างปุ่มยืมหรือคืน
    const borrowButton = document.createElement("button");

    // ถ้ามีคนยืมแล้วให้แสดงปุ่มคืน ถ้ายังว่างให้แสดงปุ่มยืม
    borrowButton.textContent = item.borrowedBy ? "คืน" : "ยืม";

    // กำหนด action ให้ปุ่ม
    borrowButton.dataset.action = item.borrowedBy ? "return" : "borrow";

    // กำหนด ID ของอุปกรณ์ให้ปุ่ม
    borrowButton.dataset.id = String(item.id);

    // เพิ่มปุ่มลงใน li
    li.append(borrowButton);

    // สร้างปุ่มลบ
    const removeButton = document.createElement("button");

    removeButton.textContent = "ลบ";

    // กำหนด action เป็น remove
    removeButton.dataset.action = "remove";

    // กำหนด ID ของอุปกรณ์ให้ปุ่มลบ
    removeButton.dataset.id = String(item.id);

    // เพิ่มปุ่มลบลงใน li
    li.append(removeButton);

    // เพิ่ม li ลงใน ul เพื่อแสดงบนหน้าเว็บ
    list.append(li);
  }
};

// ---------- CP6 event ----------

// ฟอร์มเพิ่ม:
//   form.addEventListener("submit", (event) => { ... })
//   event.preventDefault() ก่อน ไม่อย่างนั้นหน้ารีโหลดและ state หาย
//   items = addItem(items, input.value) → saveItems(items) → render(items) → ล้างช่องกรอก

form.addEventListener("submit", (event) => {

  // ป้องกันไม่ให้หน้าเว็บรีโหลดเมื่อกด Submit
  event.preventDefault();

  try {

    // เรียกกฎเพิ่มอุปกรณ์จาก borrowRules.ts
    items = addItem(items, input.value);

    // บันทึกข้อมูล
    saveItems(items);

    // แสดงรายการอุปกรณ์ใหม่
    render(items);

    // ล้างช่องกรอกชื่ออุปกรณ์
    input.value = "";

    // ซ่อนข้อความแจ้งเตือนเก่า
    showMessage("");

  } catch (err) {

    // แสดงข้อความเมื่อเกิดข้อผิดพลาด
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ปุ่มในรายการ: ผูก click ที่ list ครั้งเดียว (event delegation)
//   const button = event.target
//   ถ้าไม่ใช่ HTMLButtonElement ให้ return
//   const id = Number(button.dataset.id)
//   เลือกฟังก์ชันตาม button.dataset.action: borrowItem / returnItem / removeItem

list.addEventListener("click", (event) => {

  // รับ Element ที่ผู้ใช้คลิก
  const button = event.target;

  // ตรวจสอบว่า Element ที่คลิกเป็นปุ่มหรือไม่
  if (!(button instanceof HTMLButtonElement)) return;

  // อ่าน ID จากปุ่มและแปลงเป็น Number
  const id = Number(button.dataset.id);

  try {

    // ตรวจสอบว่าผู้ใช้กดปุ่มยืมหรือไม่
    if (button.dataset.action === "borrow") {

      // เรียกฟังก์ชันยืมอุปกรณ์
      items = borrowItem(items, id, USER_ID);

    // ตรวจสอบว่าผู้ใช้กดปุ่มคืนหรือไม่
    } else if (button.dataset.action === "return") {

      // เรียกฟังก์ชันคืนอุปกรณ์
      items = returnItem(items, id);

    // ตรวจสอบว่าผู้ใช้กดปุ่มลบหรือไม่
    } else if (button.dataset.action === "remove") {

      // เรียกฟังก์ชันลบอุปกรณ์
      items = removeItem(items, id);

    } else {

      // ถ้าไม่ตรงกับ action ที่กำหนดให้หยุดทำงาน
      return;
    }

    // บันทึกข้อมูลหลังจากทำรายการสำเร็จ
    saveItems(items);

    // วาดรายการอุปกรณ์ใหม่
    render(items);

    // ซ่อนข้อความแจ้งเตือนเก่า
    showMessage("");

  } catch (err) {

    // แสดงข้อความเมื่อเกิดข้อผิดพลาด
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ทุก event ห่อด้วย try/catch แล้วแสดงข้อความ error บนหน้าจอ
//   catch (err) { showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด") }
// ทำสำเร็จให้ showMessage("") เพื่อซ่อนข้อความเก่า

// ---------- เริ่มต้นแสดงผล ----------

render(items);

showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
