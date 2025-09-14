import "../public/mystyle.scss";

class Entity
{
    constructor(x,y)
    {
        this.x=x;
        this.y=y;
    }
}
class MovingEntity extends Entity
{
    constructor(x,y,v,summary_div_id)
    {
        super(x,y);
        this.v=v;
        this.target_component=-1;
        this.holding_component=false;
        this.energy_used=0;
        this.distance_traveled=0;
        this.summary_div_id=summary_div_id;
    }
    reset()
    {
        this.target_component=-1;
        this.holding_component=false;
        this.energy_used=0;
        this.distance_traveled=0;
    }
    check_for_next_component()
    {
        let all_components_added=true;
        for(let component of components)
        {
            if(!component.added)
            {
                all_components_added=false;
                break;
            }
        }

        if(all_components_added)
        {
            clearInterval(draw_interval);
        }
        else
        {
            this.find_target_component();
        }
    }
    move()
    {
        if(this.holding_component)
        {
            //Move towards end location

            const angle=Math.atan2(end_locations[this.target_component].y-this.y,end_locations[this.target_component].x-this.x);
            this.x+=this.v*Math.cos(angle);
            this.y+=this.v*Math.sin(angle);
            components[this.target_component].x+=this.v*Math.cos(angle);
            components[this.target_component].y+=this.v*Math.sin(angle);

            const distance=Math.sqrt(Math.pow((end_locations[this.target_component].x-this.x),2)+Math.pow((end_locations[this.target_component].y-this.y),2));

            if(distance<this.v)
            {
                this.x=end_locations[this.target_component].x;
                this.y=end_locations[this.target_component].y;
                components[this.target_component].x=end_locations[this.target_component].x;
                components[this.target_component].y=end_locations[this.target_component].y;

                this.energy_used+=this.v*this.v;
                this.distance_traveled+=distance;

                this.holding_component=false;
                components[this.target_component].added=true;
                this.check_for_next_component();
            }
            else
            {
                this.distance_traveled+=this.v;
                this.energy_used+=this.v*this.v;
            }
        }
        else
        {
            if(this.target_component!=-1)
            {
                const angle=Math.atan2(components[this.target_component].y-this.y,components[this.target_component].x-this.x);
                this.x+=this.v*Math.cos(angle);
                this.y+=this.v*Math.sin(angle);

                const distance=Math.sqrt(Math.pow((components[this.target_component].x-this.x),2)+Math.pow((components[this.target_component].y-this.y),2));

                if(distance<this.v)
                {
                    this.x=components[this.target_component].x;
                    this.y=components[this.target_component].y;

                    this.energy_used+=this.v*this.v;
                    this.distance_traveled+=distance;

                    this.holding_component=true;
                }
                else
                {
                    this.distance_traveled+=this.v;
                    this.energy_used+=this.v*this.v;
                }
            }
        }
    }
    summarize()
    {
        let summary_div=document.getElementById(this.summary_div_id);
        summary_div.innerHTML="";
        
        let p=document.createElement("p");
        summary_div.appendChild(p);
        p.classList.add("display_3");
        p.innerHTML=`Distance Traveled: ${Math.floor(this.distance_traveled)}`;

        p=document.createElement("p");
        summary_div.appendChild(p);
        p.classList.add("display_3");
        p.innerHTML=`Speed: ${this.v}`;

        p=document.createElement("p");
        summary_div.appendChild(p);
        p.classList.add("display_3");
        p.innerHTML=`Energy Used: ${this.energy_used}`;
    }
}
class Human extends MovingEntity
{
    static size=48;
    constructor(x,y,v,summary_div_id)
    {
        super(x,y,v,summary_div_id);
        this.img=new Image();
        this.img.src="../whole-hand-48.png";

        this.find_target_component();
    }
    draw()
    {
        ctx.drawImage(this.img,this.x,this.y);
    }
    
    //Human and Robot Priorities are Different
    find_target_component()
    {
        this.target_component=-1;
        let min_distance=100000;
        for(let i=0;i<components.length;i++)
        {
            const distance=Math.sqrt(Math.pow((components[i].x-this.x),2)+Math.pow((components[i].y-this.y),2));
            if(distance<min_distance&&!components[i].targeted&&!components[i].added)
            {
                this.target_component=i;
                min_distance=distance;
            }
        }
        if(this.target_component!=-1)
        {
            components[this.target_component].targeted=true;
        }
    }
}
class Robot extends MovingEntity
{
    static size=48;
    constructor(x,y,v,summary_div_id)
    {
        super(x,y,v,summary_div_id);
        this.img=new Image();
        this.img.src="../robot-48.png";

        this.find_target_component();
    }
    draw()
    {
        ctx.drawImage(this.img,this.x,this.y);
    }

    //Human and Robot Priorities are Different
    find_target_component()
    {
        this.target_component=-1;
        let min_distance=100000;
        for(let i=0;i<components.length;i++)
        {
            const distance=Math.sqrt(Math.pow((components[i].x-this.x),2)+Math.pow((components[i].y-this.y),2));
            if(distance<min_distance&&!components[i].targeted&&!components[i].added)
            {
                this.target_component=i;
                min_distance=distance;
            }
        }
        if(this.target_component!=-1)
        {
            components[this.target_component].targeted=true;
        }
    }
}
class Component extends Entity
{
    static size=48;
    
    constructor(x,y,index,weight=-1)
    {
        super(x,y);
        this.img=new Image();
        this.img.src="../gear-2-48.png";

        this.added_img=new Image();
        this.added_img.src="../gear-2-48-blue.png";

        this.index=index;
        this.weight=weight;

        this.added=false;
        this.targeted=false;
        
    }
    draw()
    {
        if(this.added)
        {
            ctx.drawImage(this.added_img,this.x,this.y);
        }
        else
        {
            ctx.drawImage(this.img,this.x,this.y);
        }
    }
}
function clear()
{
    ctx.fillStyle="#77d099ff";
    ctx.fillRect(0,0,c.width,c.height);
}
function round(number,places)
{
    number*=Math.pow(10,places);
    number=Math.round(number);
    number/=Math.pow(10,places);
    return number;
}
function overall_summarize()
{
    overall_summary_div.innerHTML="";

    let p=document.createElement("p");
    overall_summary_div.appendChild(p);
    p.innerHTML=`Time Passed: ${round(time,2)} s`;
}
function draw()
{
    clear();

    frame_number+=1;
    time+=(frames_per_second/1000);
    if(frame_number>1000)
    {
        frame_number=0;
    }

    //Move arms
    for(let arm of arms)
    {
        arm.move();
        if(frame_number%10==1)
        {
            arm.summarize();
        }
    }
    //Summarize other information
    overall_summarize();

    //Draw arms and components
    for(let component of components)
    {
        component.draw();
    }
    for(let arm of arms)
    {
        arm.draw();
    }
}
export function setup()
{
    console.log("Set up");
    frame_number=0;
    time=0;
    const human_speed=parseInt(document.getElementById("human_speed").value);
    const robot_speed=parseInt(document.getElementById("robot_speed").value);
    total_components=parseInt(document.getElementById("total_components").value);

    document.getElementById("human_speed_value").innerHTML=human_speed;
    document.getElementById("robot_speed_value").innerHTML=robot_speed;
    document.getElementById("total_components_value").innerHTML=total_components;

    components=[];
    for(let i=0;i<total_components;i++)
    {
        const x=Math.floor(Math.random()*(c.width-2*Component.size))+1*Component.size;
        const y=Math.floor(Math.random()*(c.height-2*Component.size))+1*Component.size;
        components.push(new Component(x,y,i));

        let end_x=i%components_per_row;
        let end_y=Math.floor(i/components_per_row);
        end_locations.push({x:end_x*c.width/components_per_row,y:Component.size*end_y});
    }

    arms=[];
    arms.push(new Robot(Robot.size,c.height/2,robot_speed,"robot_summary"));
    arms.push(new Human(c.width-Human.size,c.height/2,human_speed,"human_summary"));

    clearInterval(draw_interval);
    draw_interval=setInterval(draw,1000/frames_per_second);
}

let time=0;
let frames_per_second=30;
let arms=[];
let components=[];
let end_locations=[];
let c=document.getElementById("mycanvas");
let ctx=c.getContext("2d");
let frame_number=0;
let total_components=8;
let components_per_row=8;

let overall_summary_div=document.getElementById("overall_summary");

let draw_interval=null;
setup();