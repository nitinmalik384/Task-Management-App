# tests/test_tasks.py
import datetime as dt

def auth_header(client, username="user1", password="secret123"):
    # signup returns token
    r = client.post("/signup", json={"username": username, "password": password})
    assert r.status_code == 201
    token = r.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_create_and_list_tasks(client):
    headers = auth_header(client)
    # create
    create = client.post(
        "/tasks",
        json={
            "title": "First task",
            "description": "Do it",
            "status": "Pending",
            "due_date": (dt.datetime.utcnow() + dt.timedelta(days=1)).isoformat(),
        },
        headers=headers,
    )
    assert create.status_code == 201
    task = create.json()
    assert task["title"] == "First task"
    assert task["status"] == "Pending"
    assert task["assigned_to"] > 0

    # list
    lst = client.get("/tasks", headers=headers)
    assert lst.status_code == 200
    data = lst.json()
    assert len(data) == 1
    assert data[0]["title"] == "First task"

def test_filter_by_status(client):
    headers = auth_header(client, username="filterer")
    # create multiple
    client.post("/tasks", json={"title": "A", "status": "Pending"}, headers=headers)
    client.post("/tasks", json={"title": "B", "status": "In Progress"}, headers=headers)
    client.post("/tasks", json={"title": "C", "status": "Completed"}, headers=headers)

    # filter Completed
    completed = client.get("/tasks", params={"status": "Completed"}, headers=headers)
    assert completed.status_code == 200
    items = completed.json()

    assert len(items) == 1
    assert items[0]["title"] == "C"
    assert items[0]["status"] == "Completed"

def test_update_and_delete_task(client):
    headers = auth_header(client, username="editor")
    # create
    resp = client.post("/tasks", json={"title": "To Edit"}, headers=headers)
    task = resp.json()
    tid = task["id"]

    # update
    up = client.put(f"/tasks/{tid}", json={"status": "In Progress", "description": "Started"}, headers=headers)
    assert up.status_code == 200
    updated = up.json()
    assert updated["status"] == "In Progress"
    assert updated["description"] == "Started"

    # delete
    d = client.delete(f"/tasks/{tid}", headers=headers)
    assert d.status_code == 204

    # verify not found afterwards
    notfound = client.put(f"/tasks/{tid}", json={"status": "Completed"}, headers=headers)
    assert notfound.status_code == 404

def test_task_isolation_between_users(client):
    h1 = auth_header(client, username="owner1")
    h2 = auth_header(client, username="owner2")

    # user1 creates a task
    t1 = client.post("/tasks", json={"title": "Private"}, headers=h1).json()

    # user2 cannot update/delete user1 task because it is not found in their scope
    up = client.put(f"/tasks/{t1['id']}", json={"status": "Completed"}, headers=h2)
    assert up.status_code == 404

    dl = client.delete(f"/tasks/{t1['id']}", headers=h2)
    assert dl.status_code == 404
