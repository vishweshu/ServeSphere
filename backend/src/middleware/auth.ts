import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
export interface AuthRequest extends Request{
  user?:{
    id:string;
    email:string;
    role:string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
const authHeader=req.headers['authorization'];
const token= authHeader&&authHeader.split(' ')[1];
if(!token)return res.status(401).json({error:'Access denied'});

jwt.verify(token, process.env.JWT_SECRET||'secret_token_demo_12345',(err:any,user:any)=>{
  if(err)return res.status(403).json({error:'Invalid token'});
  req.user=user;
  next();
});
}

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};


export const optionalAuthenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    req.user = undefined;
    next();
    return;
  }
  jwt.verify(token, process.env.JWT_SECRET || 'secret_token_demo_12345', (err: any, user: any) => {
    if (err) {
      req.user = undefined;
    } else {
      req.user = user;
    }
    next();
  });
};
