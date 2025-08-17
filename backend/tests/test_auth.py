# tests/test_auth.py
def test_signup_returns_token_and_allows_me(client):
    # Signup
    resp = client.post("/signup", json={"username": "nitinmalik", "password": "123456"})
    assert resp.status_code == 201
    token = resp.json()["access_token"]
    assert token

    # Me with token
    me = client.get("/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    data = me.json()
    assert data["username"] == "nitinmalik"
    assert "id" in data

def test_signup_duplicate_username(client):
    client.post("/signup", json={"username": "nitinmalik", "password": "123456"})
    resp = client.post("/signup", json={"username": "nitinmalik", "password": "234567"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Username already taken"

def test_login_success_and_failure(client):
    # create user
    client.post("/signup", json={"username": "nitinmalik", "password": "123456"})
    # login ok
    ok = client.post(
        "/token",
        data={"username": "nitinmalik", "password": "123456"},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    assert ok.status_code == 200
    assert "access_token" in ok.json()

    # login fail
    bad = client.post(
        "/token",
        data={"username": "nitinmalik", "password": "wrong"},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    assert bad.status_code == 401
    assert bad.json()["detail"] == "Incorrect username or password"

def test_me_requires_token(client):
    resp = client.get("/me")
    assert resp.status_code == 401
