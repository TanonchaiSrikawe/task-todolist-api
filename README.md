## 📝 Note

1.ในโปรเจกต์นี้:

- **item** หมายถึง **Project**
- **sub-item** หมายถึง **Task**

เพื่อให้สอดคล้องกับโครงสร้าง database ที่ออกแบบไว้

## Project Overview

โปรเจกต์นี้เป็นระบบจัดการ Task ภายใน Project โดยมีระบบสมาชิก (Member) และสิทธิ์การใช้งาน (Role-based access)

ผู้ใช้งานสามารถ:

- สร้าง Project และเชิญสมาชิก
- จัดการ Project และ Task ได้ตาม role ที่กำหนด
- กำหนด assignee และ due date
- เปลี่ยนสถานะของงานตาม lifecycle (todo → in_progress → done)

Role Permission

| Role   | Create/Edit Task | Delete | Manage Members |
| ------ | ---------------- | ------ | -------------- |
| owner  | ✅               | ✅     | ✅             |
| editor | ✅               | ✅     | ❌             |
| viewer | ❌               | ❌     | ❌             |

## Tech Stack

- Backend: NestJS
- Database: MySQL
- ORM: TypeORM

## Installation

- 1.ติดตั้ง dependencies
  run คำสั่ง npm install หรือ npm i
- 2.Environment Variables
  สร้างไฟล์ `.env` และกำหนดค่า:

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=your_database_name
JWT_SECRET=your_secret

- 3.การเตรียม Database และรัน Migration

  > ⚠️ **ข้อสำคัญ:** กรุณาสร้าง Database เปล่าใน MySQL ก่อนเริ่มรันคำสั่งด้านล่างนี้ (แนะนำให้ตั้งชื่อฐานข้อมูลว่า `task_db`)
  > พิมพ์คำสั่งใน Terminal ตามลำดับดังนี้:
  > 1.npm run build
  > 2.npm run migration:run
  > **กรณีที่ Migration ไม่ผ่าน: ผมมีไฟล์สคริปต์ .sql สำหรับใช้ Import เพื่อสร้างตารางข้อมูลสำเร็จรูปแนบไปให้พร้อมกันด้วย (สามารถนำไปรันผ่าน MySQL Workbench ได้ทันที)**

- 4.Run Project โดยใช้คำสั่ง
  npm run dev

## API Documentation

สามารถทดสอบและดูรายละเอียด API ได้ 2 วิธี:

1. ผ่าน Swagger UI
   หลังจากรันโปรเจกต์: npm run dev สามารถเข้าดู API Documentation ได้ที่: http://localhost:{PORT}/api-docs
2. ผ่าน Postman
   มีการเตรียม Postman Collection ไว้แล้ว สามารถ import ได้จากไฟล์: /postman/collection.json
   วิธีใช้งาน
   เปิด Postman
   กด Import
   เลือกไฟล์ collection.json
   (ถ้ามี) ตั้งค่า environment เช่น base_url และ token

## API Overview

1. Authentication

- POST /user/register = สำหรับสร้างผู้ใช้ใหม่เพื่อเข้าสู่ระบบ
- POST /auth/login = เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน จะได้ JWT token เพื่อยืนยันตัวตนสำหรับการเข้าถึง API

2. Status

- GET /status/list = แสดงรายการสถานะทั้งหมดที่มีอยู่ในระบบ โดยจะมี todo, in_progress, done เป็นสถานะเริ่มต้น

3. User

- GET /user/list = แสดงรายชื่อผู้ใช้ทั้งหมดที่มีอยู่ระบบ โดย default จะแสดงเฉพาะผู้ใช้ที่ยังไม่ถูกลบ
- DELETE /user/delete/{task_user_id} = ลบผู้ใช้งานตาม ID ที่ระบุ โดยจะเป็นการลบแบบ soft delete ซึ่งจะไม่ลบข้อมูลออกจากฐานข้อมูลจริง แต่จะทำเครื่องหมายว่าเป็นผู้ใช้งานที่ถูกลบแล้ว

4. Project(หรือใน Database คือ Item)

- GET /item/list = แสดงรายการ Project ที่ผู้ใช้เป็นสมาชิกอยู่
- POST /item/add = เพิ่ม Project ใหม่โดยผู้ใช้จะเป็น Owner ของ Project นั้นในตอนสร้าง
- PUT /item/edit/{task_item_id} = แก้ไข Project ตาม ID ที่ระบุ โดยผู้ใช้ต้องเป็น Owner ของ Project นั้น
- DELETE /item/delete/{task_item_id} = ลบ Project ตาม ID ที่ระบุ โดยผู้ใช้ต้องเป็น Owner ของ Project นั้น

5. Member in Project

- GET /member/list = แสดงรายชื่อสมาชิกที่อยู่ใน Project นั้นๆ โดยสามารถกรองข้อมูลได้ (ต้องกรอก task_item_id หรือ task_user_id อย่างใดอย่างหนึ่ง)
- POST /member/add = เพิ่มสมาชิกเข้าไปใน Project โดยต้องระบุ task_item_id และ user ที่ต้องการเพิ่มเข้าไปใน Project นั้นๆ
- DELETE /member/delete = ลบสมาชิกออกจาก Project โดยระบุ task_member_id ที่ต้องการลบ

6. Task(หรือใน Database คือ Sub-Item)

- GET /itemsub/list = แสดงรายการ Task ย่อยทั้งหมดที่อยู่ภายใต้ Project หลักตาม task_item_id ที่ระบุ
- POST /itemsub/add = เพิ่มรายการ Task ย่อยใหม่ที่อยู่ภายใต้ Project หลักตาม task_item_id ที่ระบุ
- PUT /itemsub/edit/{task_item_sub_id} = แก้ไขรายละเอียดของ Task ย่อยที่อยู่ภายใต้ Project หลักตาม task_item_id ที่ระบุ
- PUT /itemsub/editstatus/{task_item_sub_id} = แก้ไขสถานะของ Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ตามบทบาทของผู้ใช้ที่ระบุ
- DELETE /itemsub/delete/{task_item_sub_id} = ลบ Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ

7. Assignee In Task

- POST /itemsub/addassignee = เพิ่มผู้รับผิดชอบใน Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ
- DELETE /itemsub/deleteassignee/{task_sub_assignee_id} = ลบผู้รับผิดชอบจาก Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ

## AI Usage

- ช่วยแนะนำโครงสร้างการใช้งาน NestJS และ TypeORM เนื่องจากผมไม่เคยใช้ framework นี้มาก่อน (โดยปกติใช้ Node.js + Express)
- ช่วยอธิบายและแนะนำการใช้งาน Database Migration
- ช่วยแนะนำการตั้งค่า Swagger สำหรับสร้าง API Documentation

## Manual Decisions

- ออกแบบโครงสร้างฐานข้อมูล (Database Design)
- ออกแบบโครงสร้าง API และรูปแบบ response ที่มี code status message และ data รวมถึง pagination
- logic การกำหนด role ต่างๆตามที่โจทย์กำหนดมาให้

## เงื่อนไขเพิ่มเติม

1.ในส่วนการเพิ่ม assignee ใน Task จะมีเงื่อนไขดังนี้
1.1 หาก Task นั้นไม่มี Assignee ทุกคนที่เป็น member จะสามารถเปลี่ยน status ได้
1.2 หาก Task นั้นมี Assignee ผู้ที่เป็น assignee และ role owner เท่านั้น ที่จะเปลี่ยน status ได้
1.3 1 task สามารถมี assignee ได้หลายคน
(ป้องกันผู้ใช้อื่นที่ไม่ได้อยู่ในงานมาเปลี่ยนสถานะงานตนเอง)
2.Database task_status สำหรับกรณีที่ไม่อยากมีสถานะแค่ todo,in_progress,done ในอนาคต

## Docker
สามารถรันโปรเจกต์ทั้งหมด (API + Database) ได้ผ่าน Docker ด้วยคำสั่ง:
### ครั้งแรก
docker-compose up --build

### ครั้งถัดไป
docker-compose up

```

```
