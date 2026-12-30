# joins the woff2 subsets of two OFL fonts into TTF files that contain every Vietnamese letter
import os,glob; from fontTools.ttLib import TTFont; from fontTools.merge import Merger
PF='../dl/pf/'; OUT=os.environ.get('TTF',PF+'ttf/'); os.makedirs(OUT,exist_ok=True)
def build(pat,out):
    t=[]
    for i,s in enumerate(('latin','latin-ext','vietnamese')):
        f=TTFont(glob.glob(PF+pat.format(s),recursive=True)[0]); f.flavor=None; [f.__delitem__(k) for k in('GSUB','GPOS','GDEF','kern') if k in f and i]; p=OUT+f'_{i}.ttf'; f.save(p); t.append(p)
    Merger().merge(t).save(OUT+out); [os.remove(p) for p in t]
    c=TTFont(OUT+out).getBestCmap(); miss=[x for x in 'ăâđêôơưĂÂĐÊÔƠƯạảãáàấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏõốồổỗộớờởỡợụủũứừửữựỳýỷỹỵẠẢẤẦẬẮẶẾỆỈỌỒỘỚỜỢỤỨỪỰ' if ord(x) not in c]; print(out,len(c),'missing',miss)
if __name__=='__main__':
    build('anton/**/anton-{}-400-normal.woff2','Anton.ttf')
    for w in(700,800): build('be-vietnam-pro/**/be-vietnam-pro-{}-'+f'{w}-normal.woff2',f'BeVietnamPro{w}.ttf')
