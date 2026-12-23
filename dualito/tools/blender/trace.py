import cv2,numpy as np
im=cv2.imread('/mnt/user-data/uploads/6d0d38cb-image.jpg'); print(im.shape)
H,W=im.shape[:2]; lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
# crema: b alto; visor: oscuro
m=((lab[...,2]-128>6)|(lab[...,0]<130)).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)));
n,l,s,c=cv2.connectedComponentsWithStats(m); k=1+np.argmax(s[1:,4]); m=(l==k).astype(np.uint8)*255
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m[:]=0; cv2.drawContours(m,cs,-1,255,-1)
cv2.imwrite('mask.png',m); x,y,w,h=cv2.boundingRect(m); print('bbox',x,y,w,h)
for t in np.linspace(0,1,30):
    r=int(y+t*(h-1)); row=np.flatnonzero(np.diff(np.r_[0,m[r]>0,0].astype(int))); print(r,row.tolist())
d=((lab[...,0]<135)&(m>0)).astype(np.uint8)*255; d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((41,41)))
n,l,s,c=cv2.connectedComponentsWithStats(d); k=1+np.argmax(s[1:,4]); d=(l==k).astype(np.uint8)*255; cv2.imwrite('visor.png',d); print('visor',cv2.boundingRect(d))
for (px,py) in [(1195,430),(1380,430),(1288,430),(1430,320),(1288,900),(1000,900),(1600,900),(1288,230)]:
    q=W/2576; a=im[int(py*q)-2:int(py*q)+3,int(px*q)-2:int(px*q)+3].mean((0,1))[::-1]; print(px,py,a.round())
