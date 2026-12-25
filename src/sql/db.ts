/** The company every question uses. Set B has other people and other ties, so an answer that only fits set A is caught. */
export const schema = `CREATE TABLE department (id INTEGER PRIMARY KEY, name VARCHAR(30));
CREATE TABLE employee (id INTEGER PRIMARY KEY, name VARCHAR(30), salary INTEGER, dept_id INTEGER, manager_id INTEGER, hire_date DATE);
CREATE TABLE sale (id INTEGER PRIMARY KEY, emp_id INTEGER, sale_date DATE, amount INTEGER);
CREATE TABLE attendance (emp_id INTEGER, day_no INTEGER, status VARCHAR(10));
CREATE TABLE applicant (id INTEGER PRIMARY KEY, name VARCHAR(30), email VARCHAR(40));`

export const seedA = `INSERT INTO department VALUES (1,'Engineering'),(2,'Sales'),(3,'HR'),(4,'Legal');
INSERT INTO employee VALUES
(1,'Asha',150000,NULL,NULL,'2018-04-02'),
(2,'Ravi',90000,1,1,'2019-06-10'),
(3,'Meera',80000,2,1,'2019-01-21'),
(4,'Kabir',95000,1,2,'2021-08-16'),
(5,'Zoya',90000,1,2,'2022-02-07'),
(6,'Arjun',60000,1,2,'2023-07-03'),
(7,'Sana',50000,2,3,'2023-11-20'),
(8,'Imran',85000,2,3,'2020-09-14'),
(9,'Neha',40000,3,1,'2021-03-01'),
(10,'Vikram',40000,3,9,'2024-05-27');
INSERT INTO sale VALUES (1,3,'2025-01-05',20000),(2,7,'2025-01-18',15000),(3,8,'2025-02-02',30000),(4,3,'2025-02-20',10000),(5,8,'2025-03-11',25000),(6,3,'2025-03-25',40000);
INSERT INTO attendance VALUES (4,1,'present'),(4,2,'present'),(4,3,'present'),(4,4,'absent'),(4,5,'present'),(5,1,'present'),(5,2,'present'),(5,3,'absent'),(5,4,'present'),(5,5,'present'),(6,1,'present'),(6,2,'absent'),(6,3,'present'),(6,4,'present'),(6,5,'present');
INSERT INTO applicant VALUES (1,'Riya','riya@mail.com'),(2,'Karan','karan@mail.com'),(3,'Riya S','riya@mail.com'),(4,'Dev','dev@mail.com'),(5,'Karan K','karan@mail.com'),(6,'Neha','neha@mail.com'),(7,'R. Shah','riya@mail.com');`

export const seedB = `INSERT INTO department VALUES (1,'Engineering'),(2,'Sales'),(3,'HR'),(4,'Legal'),(5,'Finance');
INSERT INTO employee VALUES
(1,'Omkar',130000,NULL,NULL,'2017-01-09'),
(2,'Pooja',120000,1,1,'2018-03-05'),
(3,'Qadir',70000,1,2,'2023-01-01'),
(4,'Ritu',70000,1,2,'2023-12-31'),
(5,'Sahil',125000,1,2,'2020-10-12'),
(6,'Tanvi',130000,2,1,'2019-07-22'),
(7,'Uday',45000,2,6,'2024-01-01'),
(8,'Veda',30000,3,6,'2022-06-15'),
(9,'Aman',45000,3,6,'2021-02-18');
INSERT INTO sale VALUES (1,7,'2025-01-03',9000),(2,6,'2025-01-30',52000),(3,7,'2025-02-14',9000),(4,7,'2025-04-01',12000);
INSERT INTO attendance VALUES (3,1,'absent'),(3,2,'present'),(3,3,'present'),(3,4,'present'),(4,1,'present'),(4,2,'present'),(4,3,'absent'),(4,4,'present'),(5,1,'present'),(5,2,'present'),(5,3,'present'),(5,4,'present');
INSERT INTO applicant VALUES (1,'Lina','lina@mail.com'),(2,'Moin','moin@mail.com'),(3,'Lina P','lina@mail.com'),(4,'Aman','aman@mail.com');`

export const tables: Record<string, [string, string][]> = {
  employee: [['id', 'primary key'], ['name', ''], ['salary', 'per month, in ₹'], ['dept_id', 'points to department.id'], ['manager_id', 'points to employee.id'], ['hire_date', '']],
  department: [['id', 'primary key'], ['name', '']],
  sale: [['id', 'primary key'], ['emp_id', 'points to employee.id'], ['sale_date', ''], ['amount', '']],
  attendance: [['emp_id', 'points to employee.id'], ['day_no', ''], ['status', 'present or absent']],
  applicant: [['id', 'primary key'], ['name', ''], ['email', '']],
}
