/** IELTS rounds a mean to the nearest half band, with .25 and .75 rounded up. */
export const overallBand=(bands:number[])=>Math.round(bands.reduce((a,b)=>a+b,0)/bands.length*2)/2;
/** Task 2 counts twice as much as Task 1 in the Writing band. */
export const writingBand=(task1:number|undefined,task2:number|undefined)=>task1===undefined?task2!:task2===undefined?task1:overallBand([task1,task2,task2]);
