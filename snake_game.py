import turtle
import time
import random

delay = 0.1

# Cài đặt màn hình
wn = turtle.Screen()
wn.title("Rắn Săn Mồi - Code by Antigravity")
wn.bgcolor("black")
wn.setup(width=600, height=600)
wn.tracer(0) # Tắt cập nhật màn hình để game mượt hơn

# Đầu rắn
head = turtle.Turtle()
head.speed(0)
head.shape("square")
head.color("green")
head.penup()
head.goto(0,0)
head.direction = "stop"

# Thức ăn
food = turtle.Turtle()
food.speed(0)
food.shape("circle")
food.color("red")
food.penup()
food.goto(0,100)

segments = []

# Điểm
score = 0
high_score = 0

pen = turtle.Turtle()
pen.speed(0)
pen.shape("square")
pen.color("white")
pen.penup()
pen.hideturtle()
pen.goto(0, 260)
pen.write("Điểm: 0  Điểm cao nhất: 0", align="center", font=("Courier", 24, "normal"))

# Hàm di chuyển
def go_up():
    if head.direction != "down":
        head.direction = "up"

def go_down():
    if head.direction != "up":
        head.direction = "down"

def go_left():
    if head.direction != "right":
        head.direction = "left"

def go_right():
    if head.direction != "left":
        head.direction = "right"

def move():
    if head.direction == "up":
        y = head.ycor()
        head.sety(y + 20)

    if head.direction == "down":
        y = head.ycor()
        head.sety(y - 20)

    if head.direction == "left":
        x = head.xcor()
        head.setx(x - 20)

    if head.direction == "right":
        x = head.xcor()
        head.setx(x + 20)

# Gắn phím
wn.listen()
wn.onkeypress(go_up, "Up")
wn.onkeypress(go_down, "Down")
wn.onkeypress(go_left, "Left")
wn.onkeypress(go_right, "Right")

# Vòng lặp chính
while True:
    wn.update()

    # Kiểm tra va chạm khung
    if head.xcor()>290 or head.xcor()<-290 or head.ycor()>290 or head.ycor()<-290:
        time.sleep(1)
        head.goto(0,0)
        head.direction = "stop"

        # Ẩn các đoạn thân rắn
        for segment in segments:
            segment.goto(1000, 1000)
        
        # Xóa danh sách thân
        segments.clear()

        # Reset điểm
        score = 0
        delay = 0.1
        pen.clear()
        pen.write("Điểm: {}  Điểm cao nhất: {}".format(score, high_score), align="center", font=("Courier", 24, "normal")) 

    # Kiểm tra ăn thức ăn
    if head.distance(food) < 20:
        # Chuyển thức ăn đến vị trí mới
        x = random.randint(-270, 270)
        y = random.randint(-270, 270)
        food.goto(x,y)

        # Thêm thân
        new_segment = turtle.Turtle()
        new_segment.speed(0)
        new_segment.shape("square")
        new_segment.color("green")
        new_segment.penup()
        segments.append(new_segment)

        # Giảm thời gian trễ (tăng tốc)
        delay -= 0.001

        # Tăng điểm
        score += 10

        if score > high_score:
            high_score = score
        
        pen.clear()
        pen.write("Điểm: {}  Điểm cao nhất: {}".format(score, high_score), align="center", font=("Courier", 24, "normal")) 

    # Di chuyển thân rắn
    for index in range(len(segments)-1, 0, -1):
        x = segments[index-1].xcor()
        y = segments[index-1].ycor()
        segments[index].goto(x, y)

    # Di chuyển đốt sát đầu
    if len(segments) > 0:
        x = head.xcor()
        y = head.ycor()
        segments[0].goto(x,y)

    move()    

    # Va chạm thân
    for segment in segments:
        if segment.distance(head) < 20:
            time.sleep(1)
            head.goto(0,0)
            head.direction = "stop"
        
            for segment in segments:
                segment.goto(1000, 1000)
            
            segments.clear()
            score = 0
            delay = 0.1
            pen.clear()
            pen.write("Điểm: {}  Điểm cao nhất: {}".format(score, high_score), align="center", font=("Courier", 24, "normal"))

    time.sleep(delay)

wn.mainloop()
