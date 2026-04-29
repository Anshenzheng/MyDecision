from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os
import random

load_dotenv()

app = Flask(__name__)
CORS(app)

app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'dev-secret-key')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)
db_host = os.getenv('DATABASE_HOST', 'localhost')
db_user = os.getenv('DATABASE_USER', 'root')
db_password = os.getenv('DATABASE_PASSWORD', '')
db_name = os.getenv('DATABASE_NAME', 'mydecision')

app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+mysqlconnector://{db_user}:{db_password}@{db_host}/{db_name}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
jwt = JWTManager(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    templates = db.relationship('Template', backref='user', lazy=True)
    histories = db.relationship('History', backref='user', lazy=True)


class Template(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    options = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    is_preset = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class History(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    template_name = db.Column(db.String(100), nullable=False)
    options = db.Column(db.Text, nullable=False)
    result = db.Column(db.String(200), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


PRESET_TEMPLATES = [
    {"name": "吃什么", "options": ["火锅", "烧烤", "炒菜", "日料", "韩餐", "西餐", "快餐", "麻辣烫"]},
    {"name": "喝什么", "options": ["奶茶", "咖啡", "果汁", "可乐", "雪碧", "茶", "牛奶", "水"]},
    {"name": "今天穿什么", "options": ["T恤+牛仔裤", "连衣裙", "卫衣", "运动装", "衬衫", "毛衣", "外套"]},
    {"name": "周末去哪玩", "options": ["公园", "商场", "电影院", "健身房", "图书馆", "宅家", "聚会"]},
    {"name": "看什么类型电影", "options": ["动作", "喜剧", "爱情", "科幻", "恐怖", "悬疑", "动画"]},
]


def init_preset_templates():
    for preset in PRESET_TEMPLATES:
        existing = Template.query.filter_by(name=preset["name"], is_preset=True).first()
        if not existing:
            template = Template(
                name=preset["name"],
                options=",".join(preset["options"]),
                is_preset=True
            )
            db.session.add(template)
    db.session.commit()


@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({"error": "用户名和密码不能为空"}), 400
    
    if User.query.filter_by(username=username).first():
        return jsonify({"error": "用户名已存在"}), 400
    
    from werkzeug.security import generate_password_hash
    new_user = User(
        username=username,
        password=generate_password_hash(password)
    )
    db.session.add(new_user)
    db.session.commit()
    
    access_token = create_access_token(identity=username)
    return jsonify({
        "message": "注册成功",
        "access_token": access_token,
        "username": username
    }), 201


@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({"error": "用户名和密码不能为空"}), 400
    
    user = User.query.filter_by(username=username).first()
    
    if not user:
        return jsonify({"error": "用户不存在"}), 404
    
    from werkzeug.security import check_password_hash
    if not check_password_hash(user.password, password):
        return jsonify({"error": "密码错误"}), 401
    
    access_token = create_access_token(identity=username)
    return jsonify({
        "message": "登录成功",
        "access_token": access_token,
        "username": username
    }), 200


@app.route('/api/templates', methods=['GET'])
@jwt_required(optional=True)
def get_templates():
    current_user = get_jwt_identity()
    
    preset_templates = Template.query.filter_by(is_preset=True).all()
    
    user_templates = []
    if current_user:
        user = User.query.filter_by(username=current_user).first()
        if user:
            user_templates = Template.query.filter_by(user_id=user.id, is_preset=False).all()
    
    return jsonify({
        "preset": [{"id": t.id, "name": t.name, "options": t.options.split(",")} for t in preset_templates],
        "user": [{"id": t.id, "name": t.name, "options": t.options.split(",")} for t in user_templates]
    })


@app.route('/api/templates', methods=['POST'])
@jwt_required()
def create_template():
    current_user = get_jwt_identity()
    user = User.query.filter_by(username=current_user).first()
    
    if not user:
        return jsonify({"error": "用户不存在"}), 404
    
    data = request.get_json()
    name = data.get('name')
    options = data.get('options')
    
    if not name or not options or len(options) < 2:
        return jsonify({"error": "模板名称和至少2个选项不能为空"}), 400
    
    template = Template(
        name=name,
        options=",".join(options),
        user_id=user.id,
        is_preset=False
    )
    db.session.add(template)
    db.session.commit()
    
    return jsonify({
        "id": template.id,
        "name": template.name,
        "options": template.options.split(",")
    }), 201


@app.route('/api/templates/<int:template_id>', methods=['DELETE'])
@jwt_required()
def delete_template(template_id):
    current_user = get_jwt_identity()
    user = User.query.filter_by(username=current_user).first()
    
    if not user:
        return jsonify({"error": "用户不存在"}), 404
    
    template = Template.query.filter_by(id=template_id, user_id=user.id).first()
    
    if not template:
        return jsonify({"error": "模板不存在"}), 404
    
    db.session.delete(template)
    db.session.commit()
    
    return jsonify({"message": "模板已删除"}), 200


@app.route('/api/history', methods=['GET'])
@jwt_required()
def get_history():
    current_user = get_jwt_identity()
    user = User.query.filter_by(username=current_user).first()
    
    if not user:
        return jsonify({"error": "用户不存在"}), 404
    
    histories = History.query.filter_by(user_id=user.id).order_by(History.created_at.desc()).limit(50).all()
    
    return jsonify([{
        "id": h.id,
        "template_name": h.template_name,
        "options": h.options.split(","),
        "result": h.result,
        "created_at": h.created_at.strftime("%Y-%m-%d %H:%M:%S")
    } for h in histories])


@app.route('/api/history', methods=['POST'])
@jwt_required(optional=True)
def save_history():
    current_user = get_jwt_identity()
    user = None
    
    if current_user:
        user = User.query.filter_by(username=current_user).first()
    
    data = request.get_json()
    template_name = data.get('template_name', '自定义')
    options = data.get('options', [])
    result = data.get('result')
    
    if not result or not options:
        return jsonify({"error": "结果和选项不能为空"}), 400
    
    history = History(
        template_name=template_name,
        options=",".join(options),
        result=result,
        user_id=user.id if user else None
    )
    db.session.add(history)
    db.session.commit()
    
    return jsonify({"message": "记录已保存"}), 201


@app.route('/api/spin', methods=['POST'])
def spin():
    data = request.get_json()
    options = data.get('options', [])
    
    if not options or len(options) < 2:
        return jsonify({"error": "至少需要2个选项"}), 400
    
    result = random.choice(options)
    
    return jsonify({
        "result": result,
        "options": options
    })


with app.app_context():
    db.create_all()
    init_preset_templates()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
