from security import hash_password, verify_password

password = "MySecurePassword123!"

stored_hash = hash_password(password)

print("Stored hash: ", stored_hash)

print("Correct Password: ", verify_password(password, stored_hash))
print("Wrong Password ", verify_password("MySecurePassword123#", stored_hash))

