import pymysql
from werkzeug.security import generate_password_hash

conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='jobsphere')

admin_hash = generate_password_hash('JobSphere#Admin2026!')
emp_hash = generate_password_hash('TechCorp#Hiring2026!')
seeker_hash = generate_password_hash('JobSeeker#Talent2026!')

print(f"Generated admin hash length: {len(admin_hash)}")
print(f"Generated emp hash length: {len(emp_hash)}")
print(f"Generated seeker hash length: {len(seeker_hash)}")

with conn.cursor() as cur:
    cur.execute("UPDATE users SET password_hash = %s WHERE role = 'admin'", (admin_hash,))
    cur.execute("UPDATE users SET password_hash = %s WHERE role = 'employer'", (emp_hash,))
    cur.execute("UPDATE users SET password_hash = %s WHERE role = 'job_seeker'", (seeker_hash,))
    conn.commit()

with conn.cursor() as cur:
    cur.execute("SELECT id, email, role, LENGTH(password_hash), password_hash FROM users")
    for row in cur.fetchall():
        print(row[0], row[1], row[2], row[3], row[4][:20] + '...')

conn.close()
print("Passwords updated successfully in MySQL!")
