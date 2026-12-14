import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {db} from './db.js';

const ACTIVE_STATUS = 'Đã đặt';
const CANCELLED_STATUS = 'Đã hủy';
const CURRENT_USER = 'Nam';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const send = (response, status, body, extraHeaders = {}) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8', ...extraHeaders});
  response.end(JSON.stringify(body));
};

const isValidDate = (value) => {
  if (!DATE_RE.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
};

const isValidTime = (value) => {
  if (!TIME_RE.test(value)) return false;
  const [hour, minute] = value.split(':').map(Number);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (!raw.trim()) return {};
  return JSON.parse(raw);
};

const mapBookingRow = (row) => ({
  id: row.id,
  roomId: row.room_id,
  roomName: row.room_name,
  owner: row.owner,
  title: row.title,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  status: row.status,
});

export async function handleRequest(request, response) {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (url.pathname === '/api/rooms' || url.pathname.startsWith('/api/rooms/')) {
      if (request.method !== 'GET') {
        return send(response, 405, {error: 'Không hỗ trợ thao tác này'}, {allow: 'GET'});
      }
      if (url.pathname !== '/api/rooms') {
        return send(response, 404, {error: 'Không tìm thấy'});
      }

      const date = url.searchParams.get('date');
      const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
      if (!date) {
        return send(response, 200, rooms);
      }
      if (!isValidDate(date)) {
        return send(response, 400, {error: 'Ngày không hợp lệ'});
      }

      const activeBookings = db
        .prepare(
          `SELECT id, room_id, date, start_time, end_time
           FROM bookings
           WHERE date = ? AND status = ?
           ORDER BY start_time ASC, end_time ASC, id ASC`,
        )
        .all(date, ACTIVE_STATUS);

      const slotsByRoom = new Map();
      for (const item of activeBookings) {
        if (!slotsByRoom.has(item.room_id)) slotsByRoom.set(item.room_id, []);
        slotsByRoom.get(item.room_id).push({
          id: item.id,
          date: item.date,
          startTime: item.start_time,
          endTime: item.end_time,
        });
      }

      return send(
        response,
        200,
        rooms.map((room) => ({
          ...room,
          bookings: slotsByRoom.get(room.id) ?? [],
        })),
      );
    }

    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const owner = url.searchParams.get('owner');
      const date = url.searchParams.get('date');
      const conditions = [];
      const params = [];

      if (owner) {
        conditions.push('b.owner = ?');
        params.push(owner);
      }
      if (date) {
        if (!isValidDate(date)) {
          return send(response, 400, {error: 'Ngày không hợp lệ'});
        }
        conditions.push('b.date = ?');
        params.push(date);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = db
        .prepare(
          `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           ${whereClause}
           ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
        )
        .all(...params);

      return send(response, 200, rows.map(mapBookingRow));
    }

    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let body;
      try {
        body = await readJsonBody(request);
      } catch {
        return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
      }

      const roomId = Number(body.roomId);
      const owner = String(body.owner ?? '').trim();
      const title = String(body.title ?? '').trim();
      const date = String(body.date ?? '').trim();
      const startTime = String(body.startTime ?? '').trim();
      const endTime = String(body.endTime ?? '').trim();

      if (!roomId || !owner || !title || !date || !startTime || !endTime) {
        return send(response, 400, {error: 'Vui lòng nhập đầy đủ thông tin đặt phòng'});
      }
      if (!isValidDate(date)) {
        return send(response, 400, {error: 'Ngày đặt phòng không hợp lệ'});
      }
      if (!isValidTime(startTime) || !isValidTime(endTime)) {
        return send(response, 400, {error: 'Khung giờ không hợp lệ'});
      }
      if (endTime <= startTime) {
        return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'});
      }

      const room = db.prepare('SELECT id, name FROM rooms WHERE id = ?').get(roomId);
      if (!room) {
        return send(response, 404, {error: 'Không tìm thấy phòng họp'});
      }

      const clash = db
        .prepare(
          `SELECT id FROM bookings
           WHERE room_id = ? AND date = ? AND status = ? AND start_time < ? AND end_time > ?`,
        )
        .get(roomId, date, ACTIVE_STATUS, endTime, startTime);
      if (clash) {
        return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
      }

      const inserted = db
        .prepare(
          `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(roomId, owner, title, date, startTime, endTime, ACTIVE_STATUS);

      return send(response, 201, {
        ok: true,
        id: Number(inserted.lastInsertRowid),
        roomId,
        roomName: room.name,
        owner,
        title,
        date,
        startTime,
        endTime,
        status: ACTIVE_STATUS,
      });
    }

    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if (cancelMatch && (request.method === 'PATCH' || request.method === 'POST')) {
      const bookingId = Number(cancelMatch[1]);
      const existing = db
        .prepare(
          `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           WHERE b.id = ?`,
        )
        .get(bookingId);

      if (!existing) {
        return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
      }
      if (existing.owner !== CURRENT_USER) {
        return send(response, 403, {error: 'Bạn không thể hủy lịch của người khác'});
      }

      if (existing.status !== CANCELLED_STATUS) {
        db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(CANCELLED_STATUS, bookingId);
      }

      return send(response, 200, mapBookingRow({...existing, status: CANCELLED_STATUS}));
    }

    const bookingItemMatch = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
    if (bookingItemMatch && request.method === 'DELETE') {
      return send(response, 405, {error: 'Không hỗ trợ xóa lịch, vui lòng hủy lịch thay vì xóa'});
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch {
    return send(response, 500, {error: 'Đã xảy ra lỗi hệ thống, vui lòng thử lại'});
  }
}

const isMainModule =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase();

if (isMainModule) {
  createServer(handleRequest).listen(5191, () => console.log('API: http://localhost:5191'));
}
