const cl = console.log;
const spinner = document.getElementById('spinner');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const TODO_URL = `${BASE_URL}/todos`;

const inputform = document.getElementById('inputform');
const titleControl = document.getElementById('title');
const userIdControl = document.getElementById('userId');
const taskControl = document.getElementById('task');

const submitBtn = document.getElementById('Submit');
const updateBtn = document.getElementById('Update');

function snackbar(msg, icon) {
        Swal.fire({
             title: msg,
              icon: icon,
              timer: 3000
        });
}

function createTodoCards(arr) {

       const todoContainer = document.getElementById('todocontainer');
       let result = '';
       arr.forEach(todo => {
         result += ` 
		    <div class="col-md-2 mb-3" id="${todo.id}">
                <div class="card h-100">
                   <div class="card-header">
                     <h5>${todo.title}</h5>
                  </div>
				  
            <div class="card-body">
                <p> <strong>User ID :</strong> ${todo.userId} </p>
				<span class="status"> ${todo.completed ? 'Completed' : 'Not Completed'}</span>
            </div>

            <div class="card-footer d-flex justify-content-between">
                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">  Edit </button>
                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">Remove </button>
            </div>
        </div>
    </div>`;
    });
         todoContainer.innerHTML = result;
}

function fetchTodos() {
           spinner.classList.remove('d-none');

          let xhr = new XMLHttpRequest();
          xhr.open('GET', TODO_URL, true);
          xhr.send();
          xhr.onload = function () {

            if (xhr.status >= 200 && xhr.status <= 299) {
                   let data = JSON.parse(xhr.response);
                   createTodoCards(data.reverse());
            } else {
              snackbar('Something Went Wrong', 'error');
           }
            spinner.classList.add('d-none');
         };
         xhr.onerror = function () {
              spinner.classList.add('d-none');
              snackbar('Network Error', 'error');
         };
}

fetchTodos();

function onTodoSubmit(eve) {

       eve.preventDefault();
        let TODO_OBJ = {
                title: titleControl.value,
                userId: userIdControl.value,
                completed: taskControl.value === 'true'
        };

     let xhr = new XMLHttpRequest();
      xhr.open('POST', TODO_URL);
      xhr.setRequestHeader('Content-Type','application/json');
      xhr.send(JSON.stringify(TODO_OBJ));
      xhr.onload = function () {

             if (xhr.status >= 200 && xhr.status <= 299) {

                  let res = JSON.parse(xhr.response);
                  let col = document.createElement('div');
                  col.className = 'col-md-2 mb-3';
                  col.id = res.id;
                  col.innerHTML = `
                        <div class="card h-100">
                             <div class="card-header">
                                 <h5>${TODO_OBJ.title}</h5>
                             </div>

                             <div class="card-body">
                                 <p> <strong>User ID :</strong> ${TODO_OBJ.userId} </p>

                ${TODO_OBJ.completed ?`<span > Completed </span>`:`<span > Not Completed </span>`}
            </div>

            <div class="card-footer d-flex justify-content-between">
                <button onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary"> Edit </button>
                <button onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger"> Remove </button>
            </div>
        </div>`;

        document.getElementById('todocontainer').prepend(col);
        inputform.reset();
        snackbar('Todo Added Successfully','success');
    }
};

}

function onEdit(ele) {
       let EDIT_ID = ele.closest('.col-md-2').id;
       localStorage.setItem('EDIT_ID',EDIT_ID);

           let EDIT_URL = `${TODO_URL}/${EDIT_ID}`;
           let xhr = new XMLHttpRequest();
            xhr.open('GET', EDIT_URL);
            xhr.send();
            xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status <= 299) {

           let res = JSON.parse(xhr.response);

           titleControl.value = res.title;
           userIdControl.value = res.userId;
            taskControl.value = res.completed;

           submitBtn.classList.add('d-none');
           updateBtn.classList.remove('d-none');
    }
};

}

function onTodoUpdate() {

          let UPDATE_ID =  localStorage.getItem('EDIT_ID');
          let UPDATE_URL = `${TODO_URL}/${UPDATE_ID}`;

          let UPDATE_OBJ = {
                     title: titleControl.value,
                     userId: userIdControl.value,
                     completed: taskControl.value === 'true'
          };
            spinner.classList.remove('d-none');

      let xhr = new XMLHttpRequest();
       xhr.open('PATCH', UPDATE_URL);
       xhr.setRequestHeader('Content-Type','application/json');
       xhr.send(JSON.stringify(UPDATE_OBJ));
       xhr.onload = function () {

           if (xhr.status >= 200 && xhr.status <= 299) {
               let card = document.getElementById(UPDATE_ID);

               card.querySelector('.card-header h5').innerText = UPDATE_OBJ.title;
               card.querySelector('.card-body p').innerHTML = `<strong>User ID :</strong> ${UPDATE_OBJ.userId}`;
			   card.querySelector('.status').innerHTML = UPDATE_OBJ.completed ? 'Completed': 'Not Completed';

                inputform.reset();
                submitBtn.classList.remove('d-none');
               updateBtn.classList.add('d-none');
               snackbar('Todo Updated Successfully','success');
            } else {
               snackbar('Something Went Wrong','error');
            }
              spinner.classList.add('d-none');
      };
}

function onRemove(ele) {
        let REMOVE_ID = ele.closest('.col-md-2').id;

        Swal.fire({
              title: 'Are You Sure?',
              text: 'Do You Want To Delete?',
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Yes Delete'
        }).then(result => {

          if (result.isConfirmed) {
            spinner.classList.remove('d-none');

             let REMOVE_URL = `${TODO_URL}/${REMOVE_ID}`;

             let xhr = new XMLHttpRequest();
             xhr.open('DELETE',REMOVE_URL);
             xhr.send();
             xhr.onload = function () {
                  if (xhr.status >= 200 && xhr.status <= 299) {
                      ele.closest('.col-md-2').remove();
                      snackbar('Todo Deleted Successfully','success');
                  } else {
                     snackbar('Something Went Wrong','error');
                  }
                    spinner.classList.add('d-none');
           };
    }
});
}

inputform.addEventListener('submit',onTodoSubmit);
updateBtn.addEventListener('click',onTodoUpdate);
