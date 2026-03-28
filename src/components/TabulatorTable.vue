<template>

  <div ref="tableRef" class="tabulator-table-wrapper" tabindex="-1" />

</template>



<script>

import { TabulatorFull as Tabulator } from 'tabulator-tables';

import 'tabulator-tables/dist/css/tabulator.min.css';



export default {

  name: 'TabulatorTable',

  props: {

    headers: {

      type: Array,

      required: true

    },

    data: {

      type: Array,

      required: true

    },

    nestedHeaders: {

      type: Boolean,

      default: false

    },

    columns: {

      type: Array,

      default: () => []

    },

    height: {

      type: [String, Number],

      default: '500px'

    },

    pasteEnabled: {

      type: Boolean,

      default: true

    }

  },

  emits: ['update-cell', 'update-data', 'paste'],

  data() {

    return {

      tabulator: null,

      activeCellPosition: null,

      isCellEditing: false

    };

  },

  mounted() {

    this.$nextTick(() => {

      this.initTabulator();

    });

  },

  beforeUnmount() {

    if (this.tabulator) {

      this.tabulator.destroy();

      this.tabulator = null;

    }

  },

  methods: {

    initTabulator() {

      const headerRow = this.nestedHeaders ? this.headers[this.headers.length - 1] : this.headers;



      const cols = headerRow.map((header, i) => {

        const colDef = this.columns[i] || {};

        const field = header.row_key || `_col${i}`;

        const isIndexColumn = field === 'index';



        return {

          title: header.label,

          field,

          headerSort: false,

          editable: isIndexColumn ? false : !colDef.readOnly,

          editor: isIndexColumn ? false : (colDef.readOnly ? false : 'input'),

          formatter: isIndexColumn ? 'rownum' : this.buildFormatter(colDef),

          mutator: !isIndexColumn && colDef.valueGetter

            ? (value, data) => colDef.valueGetter(data)

            : undefined,

          minWidth: isIndexColumn ? 60 : 80,

          width: isIndexColumn ? 60 : undefined,

          hozAlign: 'center',

          vertAlign: 'middle',

          headerHozAlign: 'center',



          headerClick: (e, column) => {

            const field = column.getField();



            const allRows = this.tabulator.getRows();

            const allColumns = this.tabulator.getColumns();



            allRows.forEach(row => {

              allColumns.forEach(col => {

                const cell = row.getCell(col.getField());

                if (cell) {

                  cell.getElement().classList.remove('tabulator-range-selected');

                }

              });

            });



            allRows.forEach(row => {

              const cell = row.getCell(field);

              if (cell) {

                cell.getElement().classList.add('tabulator-range-selected');

              }

            });

          },

        };

      });







      const heightPx = typeof this.height === 'number' ? `${this.height}px` : this.height;



      this.tabulator = new Tabulator(this.$refs.tableRef, {

        data: this.data,

        columns: cols,

        height: heightPx,

        layout: 'fitColumns',



        selectableRange: 1,

        selectableRangeColumns: true,

        selectableRangeRows: false,

        selectableRangeClearCells: true,



        editTriggerEvent: 'click',



        clipboard: this.pasteEnabled,

        clipboardCopyStyled: false,

        clipboardCopyConfig: {

          columnHeaders: false,

          rowHeaders: false

        },

        clipboardCopyRowRange: 'range',

        clipboardPasteParser: 'range',

        clipboardPasteAction: 'range',



        columnDefaults: {

          resizable: false,

        },

      });



      this.tabulator.on('clipboardPasted', (clipboard, rowData, rows) => {

        this.$emit('paste', {

          clipboard,

          rowData,

          rows,

          data: this.tabulator.getData()

        });



        this.$emit('update-data', this.tabulator.getData());

      });



      this.tabulator.on('clipboardPasteError', (clipboard) => {

      });



      this.tabulator.on('cellClick', (_e, cell) => {

        const rows = this.tabulator.getRows();

        const rowIndex = rows.indexOf(cell.getRow());

        const colIndex = this.tabulator.getColumns().findIndex(

          c => c.getField() === cell.getColumn().getField()

        );

        this.activeCellPosition = { rowIndex, colIndex };

        this.$refs.tableRef?.focus();

      });



      this.tabulator.on('cellEditing', () => {

        this.isCellEditing = true;

      });



      this.tabulator.on('cellEditCancelled', () => {

        this.isCellEditing = false;

      });



      this.tabulator.on('cellEdited', cell => {

        this.isCellEditing = false;



        const row = cell.getRow().getPosition(); // 1-based, excludes header

        const header = cell.getColumn().getField();

        const colIndex = this.tabulator.getColumns().findIndex(c => c.getField() === header);

        const colDef = this.columns[colIndex] || {};



        let newValue = cell.getValue();

        const oldValue = cell.getOldValue();



        if (colDef.type === 'numeric' && newValue !== '' && newValue !== null) {

          const parsed = parseFloat(newValue);

          newValue = isNaN(parsed) ? NaN : parsed;

          cell.getRow().update({ [header]: newValue });

        }



        this.$emit('update-cell', {

          row,

          header,

          oldValue,

          newValue

        });

      });

    },



    buildFormatter(colDef) {

      const validator = colDef.validator;

      return function (cell) {

        const value = cell.getValue();

        const el = cell.getElement();

        el.style.backgroundColor = '';

        if (validator) {

          const isValid = validator(value);

          if (!isValid) {

            el.style.backgroundColor = '#ffcccc';

            el.classList.add('tabulator-cell-invalid');

          } else {

            el.classList.remove('tabulator-cell-invalid');

          }

        }

        return value !== null && value !== undefined ? String(value) : '';

      };

    },



  }

};

</script>



<style>

.tabulator .tabulator-header {

  color: #222 !important;

}



.tabulator .tabulator-header .tabulator-col {

  background-color: #f0f0f0;

  color: #222;

  text-align: center;

  font-weight: 400;

  white-space: nowrap;

  font-size: 12px;

  border-right: 1px solid #ccc;

}



.tabulator {

  font-size: 12px;

  border: none;

  background-color: white !important;

}



.tabulator-row .tabulator-cell {

  border-right: 1px solid #ccc;

  height: 23px;

  padding: 0px;

}





.tabulator .tabulator-header {

  border-top: 1px solid #ccc;

}



.tabulator-row.tabulator-row-even {

  border-top: 1px solid #ccc;

  background-color: unset;

  border-bottom: 1px solid #ccc;

}



/* First row styling */





/* Last row styling */

.tabulator-row.tabulator-last-row {

  border-top: 1px solid #ccc;

  border-bottom: 1px solid #ccc;

}



.tabulator-row.tabulator-selectable:hover {

  background-color: unset;

  cursor: pointer;

}



.tabulator .tabulator-header .tabulator-col .tabulator-col-content :hover {

  color: #c8ff08 !important;

}



/* Invalid cell styling - default red background */

.tabulator-cell.tabulator-cell-invalid {

  background-color: #ffcccc !important;

}



/* Normal selected cells (no invalid) */

.tabulator-row .tabulator-cell.tabulator-range-selected:not(.tabulator-range-only-cell-selected):not(.tabulator-range-row-header):not(.tabulator-cell-invalid) {

  background-color: rgba(0, 94, 255, 0.2) !important;

}



/* When cell is selected AND invalid, overlay semi-transparent blue on top of red */

.tabulator-row .tabulator-cell.tabulator-range-selected.tabulator-cell-invalid {

  background: linear-gradient(rgba(0, 94, 255, 0.15), rgba(0, 94, 255, 0.15)), #ffcccc !important;

}



/* First column cell styling */

.tabulator-row .tabulator-cell:first-child {

  border-left: 1px solid #ccc;

}

</style>

